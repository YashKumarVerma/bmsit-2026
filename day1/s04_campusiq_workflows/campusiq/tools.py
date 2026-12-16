import json
from dataclasses import dataclass, asdict
from uuid import uuid4
from .config import DATA

def search_course(name: str) -> dict:
    """Find an exact course name or alias in the fictional catalogue."""
    for course in json.loads((DATA / 'courses.json').read_text()):
        if name.strip().casefold() in [x.casefold() for x in [course['name'], *course['aliases']]]:
            return course
    return {'error': 'Course not found'}

def check_eligibility(name: str, marks: int) -> dict:
    """Check prerequisite marks using the catalogue threshold, not a supplied threshold."""
    if type(marks) is not int or not 0 <= marks <= 100:
        return {'error': 'Marks must be an integer from 0 to 100'}
    course = search_course(name)
    if 'error' in course: return course
    return {'course': course['name'], 'marks': marks, 'minimum': course['minimum'], 'eligible': marks >= course['minimum']}

@dataclass(frozen=True)
class TicketDraft:
    category: str
    description: str
    status: str = 'pending_approval'

def draft_ticket(category: str, description: str) -> dict:
    """Prepare a fictional ticket draft; never submit it."""
    if category not in ('academic', 'technical') or not 1 <= len(description.strip()) <= 500:
        return {'error': 'Choose academic or technical; description must be 1–500 characters'}
    return asdict(TicketDraft(category, description.strip()))

def decide_ticket(draft: dict, approved: bool) -> dict:
    """Called by the host UI only, never exposed to the AI agent."""
    if draft.get('status') != 'pending_approval': return {'error': 'No pending draft'}
    checked = draft_ticket(draft.get('category', ''), draft.get('description', ''))
    if 'error' in checked: return checked
    if approved is not True: return {'status': 'rejected'}
    return {**checked, 'status': 'simulated_created', 'ticket_id': 'DEMO-' + uuid4().hex[:8]}

def support_workflow(course: str, marks: int) -> dict:
    result = check_eligibility(course, marks)
    if 'error' in result: return result
    return {'eligibility': result, 'draft': draft_ticket('academic', f"Eligibility query for {result['course']}: {'eligible' if result['eligible'] else 'not eligible'}")}

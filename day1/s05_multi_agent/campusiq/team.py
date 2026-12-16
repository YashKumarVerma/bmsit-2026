from .config import mode, model
from .tools import search_course

def run_team(requirement):
    facts = search_course('AI')
    if mode() == 'offline':
        return {'research':f'Illustrative specification: use catalogue resources and reject unknown courses. Evidence: {facts}', 'coding':'Proposed implementation: call search_course(name), return resources or an error.', 'testing':'Suggested cases: AI alias, unknown course, empty input. Tests not executed by this role.', 'status':'human_review_required (scripted offline demo)'}
    llm = model()
    research = llm.invoke(f'Research agent: write acceptance criteria and assumptions. Requirement: {requirement}. Sample facts: {facts}').content
    coding = llm.invoke(f'Coding agent: propose Python code only; do not execute. Specification: {research}').content
    testing = llm.invoke(f'Testing agent: propose tests, do not claim execution. Spec: {research}\nCode: {coding}').content
    return {'research':research,'coding':coding,'testing':testing,'status':'human_review_required'}

def register(student_id: str, course: str) -> dict:
    """Completed version of the session 1 coding-agent exercise."""
    from .tools import search_course
    if not isinstance(student_id,str) or not student_id.strip():
        raise ValueError('Student ID required')
    result = search_course(course)
    if 'error' in result: raise ValueError(result['error'])
    return {'student_id':student_id.strip(),'course':result['name'],'status':'demo_registered'}

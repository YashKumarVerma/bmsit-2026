def scholarship(marks: int, attendance: int) -> dict:
    """Reference extension based on fictional policy.pdf, page 1."""
    if any(type(x) is not int or not 0 <= x <= 100 for x in (marks, attendance)):
        return {'error':'Both values must be integers from 0 to 100'}
    return {'eligible': marks >= 80 and attendance >= 75, 'source':'policy.pdf p.1'}

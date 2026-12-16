from campusiq.registration import register
if __name__ == '__main__':
    print(register('ST001','AI'))
    try: register('', 'AI')
    except ValueError as exc: print('Expected validation:',exc)

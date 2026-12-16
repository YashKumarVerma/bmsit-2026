from campusiq.challenge import scholarship
if __name__ == '__main__':
    for marks,attendance in [(80,75),(79,75),(80,74),(120,90)]: print(marks,attendance,scholarship(marks,attendance))

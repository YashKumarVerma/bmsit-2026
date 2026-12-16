import json
from campusiq.team import run_team
if __name__ == '__main__': print(json.dumps(run_team('Recommend learning resources for a selected course'),indent=2,default=str))

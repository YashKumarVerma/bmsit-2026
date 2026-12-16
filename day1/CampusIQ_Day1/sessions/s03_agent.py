import argparse, json
from campusiq.config import mode
from campusiq.tools import support_workflow, decide_ticket
from campusiq.agent import run_agent
if __name__ == '__main__':
    p=argparse.ArgumentParser();p.add_argument('--course',default='AI');p.add_argument('--marks',type=int,default=72);p.add_argument('--approve',action='store_true');a=p.parse_args()
    if mode()=='online':
        print(json.dumps(run_agent(f'Find {a.course}, check eligibility for {a.marks} marks and draft an academic ticket.'),indent=2,default=str))
    result=support_workflow(a.course,a.marks); print(json.dumps(result,indent=2))
    if a.approve and 'draft' in result: print(decide_ticket(result['draft'],True))

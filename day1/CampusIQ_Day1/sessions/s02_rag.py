import argparse, json
from campusiq.rag import answer
if __name__ == '__main__':
    p=argparse.ArgumentParser(); p.add_argument('question',nargs='?',default='What is the attendance requirement?'); args=p.parse_args()
    print(json.dumps(answer(args.question),indent=2,ensure_ascii=False))

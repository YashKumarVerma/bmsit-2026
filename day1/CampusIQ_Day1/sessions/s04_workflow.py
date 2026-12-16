from campusiq.rag import answer
from campusiq.tools import search_course, support_workflow
if __name__ == '__main__':
    print(answer('What are the AI elective prerequisites?'))
    print(search_course('AI'))
    print(support_workflow('AI',72))
    print('Run: python -m streamlit run app.py')

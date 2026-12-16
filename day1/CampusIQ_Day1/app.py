import streamlit as st
from campusiq.config import mode
from campusiq.rag import answer
from campusiq.tools import search_course, support_workflow, decide_ticket
from campusiq.agent import run_agent
from campusiq.team import run_team
from campusiq.challenge import scholarship
st.set_page_config(page_title='CampusIQ',page_icon='🎓')
st.title('CampusIQ | Day 1')
st.caption(f'{mode()} mode • Fictional campus data • No real ticket submission')
page=st.sidebar.radio('Choose workflow',['Academic Q&A','Learning resources','Support ticket','AI tool agent','Multi-agent team','Scholarship challenge'])
try:
    if page=='Academic Q&A':
        q=st.text_input('Question','What is the attendance requirement?')
        if st.button('Retrieve answer') and q.strip():
            result=answer(q);st.write(result['answer']);st.json(result['sources'])
    elif page=='Learning resources':
        c=st.selectbox('Course',['AI','Cloud Computing','Data Analytics'])
        st.json(search_course(c))
    elif page=='Support ticket':
        c=st.selectbox('Course',['AI','Cloud Computing','Data Analytics']);m=st.number_input('Prerequisite marks',0,100,72)
        if st.button('Check and draft'):
            result=support_workflow(c,m);st.session_state['draft']=result.get('draft');st.session_state['eligibility']=result.get('eligibility');st.session_state.pop('receipt',None)
        if st.session_state.get('eligibility'): st.json(st.session_state['eligibility'])
        if st.session_state.get('draft'):
            st.json(st.session_state['draft']);a,b=st.columns(2)
            decision=True if a.button('Approve demo ticket') else False if b.button('Reject') else None
            if decision is not None:
                st.session_state['receipt']=decide_ticket(st.session_state.pop('draft'),decision);st.rerun()
        if st.session_state.get('receipt'): st.json(st.session_state['receipt'])
    elif page=='AI tool agent':
        if mode()=='offline': st.info('Online mode required for model-driven tool calling. Use Support ticket for the deterministic offline workflow.')
        else:
            q=st.text_area('Goal','Check AI eligibility for 72 marks and draft an academic ticket.')
            if st.button('Run agent') and q.strip():
                result=run_agent(q);st.write(result['answer']);st.json(result['trace']);st.caption('Drafts only. Use Support ticket to explicitly approve a simulated ticket.')
    elif page=='Multi-agent team':
        q=st.text_area('Requirement','Recommend learning resources for a selected course')
        if st.button('Run team'): st.json(run_team(q))
    else:
        m=st.number_input('Marks',0,100,80);a=st.number_input('Attendance',0,100,75)
        if st.button('Check scholarship'): st.json(scholarship(m,a))
except Exception as exc:
    st.error(f'Workflow failed ({type(exc).__name__}). Check configuration, dependencies and model access. See README.')

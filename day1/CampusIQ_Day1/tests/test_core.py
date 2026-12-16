import unittest
from unittest.mock import patch
from campusiq.tools import *
from campusiq.registration import register
from campusiq.challenge import scholarship
from campusiq.rag import answer,load_documents
from campusiq.team import run_team
class CampusTests(unittest.TestCase):
    def test_course(self): self.assertEqual(search_course('AI')['minimum'],60)
    def test_unknown(self): self.assertIn('error',search_course('Unknown'))
    def test_boundary(self):
        self.assertTrue(check_eligibility('AI',60)['eligible']);self.assertFalse(check_eligibility('AI',59)['eligible'])
    def test_invalid(self):
        for m in (-1,120,True,60.5): self.assertIn('error',check_eligibility('AI',m))
    def test_registration(self):
        self.assertEqual(register('S1','AI')['status'],'demo_registered')
        with self.assertRaises(ValueError): register('','AI')
    def test_approval(self):
        d=support_workflow('AI',72)['draft'];self.assertEqual(decide_ticket(d,False)['status'],'rejected');self.assertEqual(decide_ticket(d,True)['status'],'simulated_created')
    def test_invalid_draft(self): self.assertIn('error',decide_ticket({'status':'pending_approval'},True))
    def test_scholarship(self):
        self.assertTrue(scholarship(80,75)['eligible']);self.assertFalse(scholarship(79,75)['eligible']);self.assertIn('error',scholarship(101,75))
    @patch.dict('os.environ',{'CAMPUS_MODE':'offline'})
    def test_rag(self):
        self.assertIn('75 percent',answer('attendance requirement')['answer']);self.assertFalse(answer('Martian volcanoes')['sources'])
        self.assertTrue(any('xlsx' in s for s,t in load_documents()));self.assertTrue(any('pdf' in s for s,t in load_documents()))
    @patch.dict('os.environ',{'CAMPUS_MODE':'offline'})
    def test_team(self): self.assertIn('human_review_required',run_team('recommend')['status'])
if __name__=='__main__': unittest.main()

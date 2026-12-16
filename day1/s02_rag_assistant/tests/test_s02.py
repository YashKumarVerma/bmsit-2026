import unittest
from unittest.mock import patch
from campusiq.rag import answer, load_documents


class SessionTests(unittest.TestCase):
    @patch.dict('os.environ', {'CAMPUS_MODE': 'offline'})
    def test_rag(self):
        self.assertIn('75 percent', answer('attendance requirement')['answer']); self.assertFalse(answer('Martian volcanoes')['sources'])
        self.assertTrue(any('xlsx' in s for s, t in load_documents())); self.assertTrue(any('pdf' in s for s, t in load_documents()))


if __name__ == '__main__': unittest.main()

import unittest
from unittest.mock import patch
from campusiq.tools import search_course
from campusiq.team import run_team


class SessionTests(unittest.TestCase):
    def test_course(self): self.assertEqual(search_course('AI')['minimum'], 60)
    def test_unknown(self): self.assertIn('error', search_course('Unknown'))
    @patch.dict('os.environ', {'CAMPUS_MODE': 'offline'})
    def test_team(self): self.assertIn('human_review_required', run_team('recommend')['status'])


if __name__ == '__main__': unittest.main()

import unittest
from unittest.mock import patch
from campusiq.tools import search_course
from campusiq.registration import register


class SessionTests(unittest.TestCase):
    def test_course(self): self.assertEqual(search_course('AI')['minimum'], 60)
    def test_unknown(self): self.assertIn('error', search_course('Unknown'))
    def test_registration(self):
        self.assertEqual(register('S1', 'AI')['course'], 'Artificial Intelligence')
        with self.assertRaises(ValueError): register('', 'AI')
        with self.assertRaises(ValueError): register('S1', 'Astrology')


if __name__ == '__main__': unittest.main()

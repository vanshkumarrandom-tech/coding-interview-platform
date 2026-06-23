// scripts/seed.js — Populate DB with sample data
// Run: node scripts/seed.js

require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const Problem  = require('../models/Problem');
const User     = require('../models/User');

const PROBLEMS = [
  {
    order: 1,
    title: 'Two Sum',
    difficulty: 'Easy',
    tags: ['Array', 'Hash Table'],
    companies: ['Amazon', 'Google', 'Apple', 'Microsoft'],
    description: 'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.',
    examples: [
      { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9' },
      { input: 'nums = [3,2,4], target = 6', output: '[1,2]' },
    ],
    constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', 'Only one valid answer exists.'],
    starterCode: {
      python: 'def twoSum(nums, target):\n    pass',
      javascript: 'var twoSum = function(nums, target) {\n    \n};',
      java: 'class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        \n    }\n}',
      cpp: 'class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        \n    }\n};',
    },
    testCases: [
      { input: '[2,7,11,15]\n9', expectedOutput: '[0,1]' },
      { input: '[3,2,4]\n6', expectedOutput: '[1,2]', isHidden: true },
      { input: '[3,3]\n6', expectedOutput: '[0,1]', isHidden: true },
    ],
    hints: ['Try using a hash map to store values you have seen.', 'For each element x, check if target-x is in the map.'],
  },
  {
    order: 2,
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    tags: ['Stack', 'String'],
    companies: ['Amazon', 'Google', 'Meta'],
    description: "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.",
    examples: [
      { input: 's = "()"', output: 'true' },
      { input: 's = "()[]{}"', output: 'true' },
      { input: 's = "(]"', output: 'false' },
    ],
    constraints: ['1 <= s.length <= 10^4', 's consists of parentheses only.'],
    starterCode: {
      python: 'def isValid(s: str) -> bool:\n    pass',
      javascript: 'var isValid = function(s) {\n    \n};',
      java: 'class Solution {\n    public boolean isValid(String s) {\n        \n    }\n}',
      cpp: 'class Solution {\npublic:\n    bool isValid(string s) {\n        \n    }\n};',
    },
    testCases: [
      { input: '()', expectedOutput: 'true' },
      { input: '()[]{}"', expectedOutput: 'true', isHidden: true },
      { input: '(]', expectedOutput: 'false', isHidden: true },
    ],
    hints: ['Use a stack data structure.', 'Push opening brackets, pop on closing — check if they match.'],
  },
  {
    order: 3,
    title: 'Merge Two Sorted Lists',
    difficulty: 'Easy',
    tags: ['Linked List', 'Recursion'],
    companies: ['Amazon', 'Microsoft', 'Apple'],
    description: 'You are given the heads of two sorted linked lists list1 and list2. Merge the two lists into one sorted list and return the head of the merged list.',
    examples: [
      { input: 'list1 = [1,2,4], list2 = [1,3,4]', output: '[1,1,2,3,4,4]' },
      { input: 'list1 = [], list2 = []', output: '[]' },
    ],
    constraints: ['0 <= number of nodes <= 50', '-100 <= Node.val <= 100'],
    starterCode: {
      python: 'def mergeTwoLists(list1, list2):\n    pass',
      javascript: 'var mergeTwoLists = function(list1, list2) {\n    \n};',
      java: 'class Solution {\n    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {\n        \n    }\n}',
      cpp: 'class Solution {\npublic:\n    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {\n        \n    }\n};',
    },
    testCases: [
      { input: '[1,2,4]\n[1,3,4]', expectedOutput: '[1,1,2,3,4,4]' },
    ],
    hints: ['Use a dummy head node to simplify the logic.', 'Compare heads of both lists and advance the pointer of the smaller one.'],
  },
  {
    order: 4,
    title: 'Maximum Subarray',
    difficulty: 'Medium',
    tags: ['Array', 'Divide and Conquer', 'DP'],
    companies: ['Amazon', 'Google', 'Microsoft', 'Apple'],
    description: 'Given an integer array nums, find the subarray with the largest sum, and return its sum.',
    examples: [
      { input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6', explanation: 'Subarray [4,-1,2,1] has sum 6.' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    starterCode: {
      python: 'def maxSubArray(nums):\n    pass',
      javascript: 'var maxSubArray = function(nums) {\n    \n};',
      java: 'class Solution {\n    public int maxSubArray(int[] nums) {\n        \n    }\n}',
      cpp: 'class Solution {\npublic:\n    int maxSubArray(vector<int>& nums) {\n        \n    }\n};',
    },
    testCases: [
      { input: '[-2,1,-3,4,-1,2,1,-5,4]', expectedOutput: '6' },
      { input: '[1]', expectedOutput: '1', isHidden: true },
      { input: '[5,4,-1,7,8]', expectedOutput: '23', isHidden: true },
    ],
    hints: ["Try Kadane's Algorithm — track current and global max.", 'If currentSum < 0, reset it to 0 (or current element).'],
  },
  {
    order: 5,
    title: 'Merge k Sorted Lists',
    difficulty: 'Hard',
    tags: ['Linked List', 'Divide and Conquer', 'Heap'],
    companies: ['Amazon', 'Google', 'Facebook', 'Microsoft'],
    description: 'You are given an array of k linked-lists, each linked-list is sorted in ascending order. Merge all the linked-lists into one sorted linked-list and return it.',
    examples: [
      { input: 'lists = [[1,4,5],[1,3,4],[2,6]]', output: '[1,1,2,3,4,4,5,6]' },
    ],
    constraints: ['k == lists.length', '0 <= k <= 10^4', '0 <= lists[i].length <= 500'],
    starterCode: {
      python: 'def mergeKLists(lists):\n    pass',
      javascript: 'var mergeKLists = function(lists) {\n    \n};',
      java: 'class Solution {\n    public ListNode mergeKLists(ListNode[] lists) {\n        \n    }\n}',
      cpp: 'class Solution {\npublic:\n    ListNode* mergeKLists(vector<ListNode*>& lists) {\n        \n    }\n};',
    },
    testCases: [
      { input: '[[1,4,5],[1,3,4],[2,6]]', expectedOutput: '[1,1,2,3,4,4,5,6]' },
    ],
    hints: ['Use a min-heap (priority queue) with one element from each list.', 'Alternatively, use divide-and-conquer: merge lists pairwise.'],
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/codemaster');
    console.log('✅ Connected to MongoDB');

    // Clear existing
    await Problem.deleteMany({});
    await User.deleteMany({ role: 'user' });
    console.log('🗑  Cleared existing data');

    // Seed problems
    const created = await Problem.insertMany(PROBLEMS);
    console.log(`✅ Seeded ${created.length} problems`);

    // Seed admin user
    const admin = await User.create({
      username: 'admin',
      email: 'admin@codemaster.dev',
      password: 'Admin@123456',
      role: 'admin',
      rating: 3000,
      rank: 'Guardian',
    });
    console.log(`✅ Admin user created: ${admin.email}`);

    // Seed demo user
    const demo = await User.create({
      username: 'demo_coder',
      email: 'demo@codemaster.dev',
      password: 'Demo@123456',
      rating: 1500,
      rank: 'Specialist',
      easySolved: 45,
      mediumSolved: 28,
      hardSolved: 8,
      streak: 12,
    });
    console.log(`✅ Demo user created: ${demo.email}`);

    console.log('\n🎉 Seed complete!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();

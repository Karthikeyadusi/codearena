import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "/api";

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

/**
 * Fetch question details by ID.
 * GET /api/questions/:id
 */
export async function fetchQuestion(questionId) {
  try {
    const { data } = await client.get(`/questions/${questionId}`);
    return data;
  } catch (err) {
    // Return mock data when backend is unavailable (dev mode)
    if (import.meta.env.DEV) {
      console.warn("[api] Using mock question data");
      return MOCK_QUESTIONS[questionId] || MOCK_QUESTION;
    }
    throw new Error(err.response?.data?.message || "Failed to fetch question.");
  }
}

/**
 * Fetch user's unique puzzle input.
 * GET /api/puzzle/:questionId?userId=xxx
 */
export async function fetchPuzzleInput(questionId, userId) {
  try {
    const { data } = await client.get(`/puzzle/${questionId}`, { params: { userId } });
    return data.input || data;
  } catch (err) {
    if (import.meta.env.DEV) {
      console.warn("[api] Using mock puzzle input");
      return MOCK_PUZZLE_INPUT;
    }
    throw new Error(err.response?.data?.message || "Failed to fetch puzzle input.");
  }
}

/**
 * Submit an answer.
 * POST /api/submit
 */
export async function submitAnswer({ userId, questionId, answer }) {
  try {
    const { data } = await client.post("/submit", { userId, questionId, answer });
    return data;
  } catch (err) {
    if (import.meta.env.DEV) {
      console.warn("[api] Using mock submission response");
      // Simulate 50% chance correct for demo
      const correct = answer === "142" || answer.toLowerCase() === "answer";
      return {
        correct,
        submittedAnswer: answer,
        expectedAnswer: correct ? answer : "142",
        message: correct ? "Perfect! You nailed it! 🎉" : "So close! Check your accumulation logic.",
        points: correct ? 100 : 0,
      };
    }
    throw new Error(err.response?.data?.message || "Submission failed.");
  }
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_QUESTION = {
  id: "1",
  day: 1,
  title: "Trebuchet?!",
  difficulty: "Medium",
  tags: ["String Parsing", "Digit Extraction"],
  description:
    "Something is wrong with global snow production, and you've been selected to take a look. The Elves have also handed you a map; on the map, they've used stars to mark the top fifty locations that are likely to be having problems. You've been doing this long enough to know that to restore snow operations, you need to check all fifty stars by December 25th.",
  descriptionExtra:
    "The newly-improved calibration document consists of lines of text; each line originally contained a specific calibration value that the Elves now need to recover. On each line, the calibration value can be found by combining the first digit and the last digit (in that order) to form a single two-digit number. What is the sum of all of the calibration values?",
  examples: [
    {
      input: "1abc2\npqr3stu8vwx\na1b2c3d4e5f\ntreb7uchet",
      output: "142",
      explanation: "The calibration values are 12, 38, 15, 77. Sum = 142.",
    },
    {
      input: "two1nine\neightwothree\nabcone2threexyz",
      output: "281",
      explanation: "Using spelled-out digit words too: 29+83+13+24+42+14+76 = 281.",
    },
    {
      input: "xtwone3four\n4nineeightseven2\nzoneight234\n7pqrstsixteen",
      output: "422",
      explanation: "Values: 24, 42, 14, 76. When spelled-out digits count.",
    },
    {
      input: "eighttwothree\nfiveight\none23\nfour567",
      output: "93",
      explanation: "Carefully check for overlapping digit words at boundaries.",
    },
  ],
  constraints: [
    "Each line contains at least one digit",
    "Lines may contain spelled-out digit words (one–nine)",
    "1 ≤ line length ≤ 50",
    "1 ≤ number of lines ≤ 1000",
  ],
  starterTemplates: {
    python: `import sys

def solve(data: str) -> int:
    lines = data.strip().split("\\n")
    total = 0
    for line in lines:
        digits = [c for c in line if c.isdigit()]
        if digits:
            total += int(digits[0] + digits[-1])
    return total

# Read puzzle input
puzzle_input = """PASTE_INPUT_HERE"""
print(solve(puzzle_input))
`,
    javascript: `function solve(data) {
  const lines = data.trim().split('\\n');
  let total = 0;
  for (const line of lines) {
    const digits = line.split('').filter(c => /\\d/.test(c));
    if (digits.length > 0) {
      total += parseInt(digits[0] + digits[digits.length - 1]);
    }
  }
  return total;
}

const puzzleInput = \`PASTE_INPUT_HERE\`;
console.log(solve(puzzleInput));
`,
    java: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        String input = "PASTE_INPUT_HERE";
        System.out.println(solve(input));
    }
    
    static int solve(String data) {
        String[] lines = data.trim().split("\\\\n");
        int total = 0;
        for (String line : lines) {
            List<Character> digits = new ArrayList<>();
            for (char c : line.toCharArray()) {
                if (Character.isDigit(c)) digits.add(c);
            }
            if (!digits.isEmpty()) {
                total += Integer.parseInt("" + digits.get(0) + digits.get(digits.size()-1));
            }
        }
        return total;
    }
}
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;

int solve(const string& data) {
    istringstream ss(data);
    string line;
    int total = 0;
    while (getline(ss, line)) {
        vector<char> digits;
        for (char c : line) if (isdigit(c)) digits.push_back(c);
        if (!digits.empty()) {
            total += stoi(string(1, digits.front()) + string(1, digits.back()));
        }
    }
    return total;
}

int main() {
    string input = R"(PASTE_INPUT_HERE)";
    cout << solve(input) << endl;
    return 0;
}
`,
    c: `#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main() {
    // Read from stdin or hardcode input
    char line[256];
    int total = 0;
    while (fgets(line, sizeof(line), stdin)) {
        char first = 0, last = 0;
        for (int i = 0; line[i]; i++) {
            if (isdigit(line[i])) {
                if (!first) first = line[i];
                last = line[i];
            }
        }
        if (first) total += (first - '0') * 10 + (last - '0');
    }
    printf("%d\\n", total);
    return 0;
}
`,
  },
};

// map of questionId → mock details (used when dev backend unavailable)
const MOCK_QUESTIONS = {
  "1": MOCK_QUESTION,
  "4": {
    id: "4",
    day: 4,
    title: "Two Sum",
    difficulty: "Easy",
    tags: ["Array", "Hash Table"],
    description:
      "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.",
    examples: [
      {
        input: "nums = [2,7,11,15], target = 9",
        output: "[0,1]",
        explanation: "Because nums[0] + nums[1] == 9, we return [0,1].",
      },
      {
        input: "nums = [3,2,4], target = 6",
        output: "[1,2]",
        explanation: "nums[1] + nums[2] == 6.",
      },
    ],
    constraints: [
      "2 <= nums.length <= 10^4",
      "-10^9 <= nums[i] <= 10^9",
      "-10^9 <= target <= 10^9",
      "Only one valid answer exists."
    ],
    starterTemplates: {
      python: `def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i

# Example usage
print(two_sum([2,7,11,15], 9))
`,
      javascript: `function twoSum(nums, target) {
  const map = {};
  for (let i = 0; i < nums.length; i++) {
    const needed = target - nums[i];
    if (needed in map) return [map[needed], i];
    map[nums[i]] = i;
  }
}

console.log(twoSum([2,7,11,15], 9));
`,
    },
  },
};

const MOCK_PUZZLE_INPUT = `two1nine
eightwothree
abcone2threexyz
xtwone3four
4nineeightseven2
zoneight234
7pqrstsixteen
3fiveight2
sevenine7
1twothree
fournine5six
eightwo4
threeight5
1aaa2
5bbb6
oneight
ninethree7
two34five
6fourseven
8eightone`;

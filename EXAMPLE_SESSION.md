# Example Learning Session

This document shows a complete example of how to use the DSA Learning Platform.

## Scenario: Learning the Two Sum Problem

### 1. Problem Input
**Platform:** LeetCode  
**Question ID:** 1

### 2. Problem Display

**Title:** Two Sum  
**Difficulty:** Easy  

**Description:**
Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.

**Example:**
```
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: Because nums[0] + nums[1] == 9, we return [0, 1].
```

### 3. Student's Intuition (Example)

```
My approach:

I see this is about finding two numbers that sum to a target value.

Initial thought: I could use two loops - outer loop picks first number, 
inner loop checks remaining numbers. But that would be O(n²) which seems slow.

Better approach:
- Use a hash map to remember numbers I've seen and their positions
- For each number, calculate what value I need (target - current)
- Check if that value exists in my hash map
- If yes, return both indices
- If no, add current number to hash map

Time complexity: O(n) - single pass through array
Space complexity: O(n) - storing up to n elements in hash map

Edge cases to consider:
- What if array is empty?
- What if no solution exists?
- Can I use the same element twice?
```

### 4. AI Feedback (Example Response)

**Rating:** 9/10 ⭐⭐⭐⭐⭐

**Review:**
Excellent intuition! You correctly identified the brute force approach and immediately optimized to a hash map solution. Your complexity analysis is accurate, and you thought about edge cases. The only minor point: the problem guarantees exactly one solution, so you don't need to worry about "no solution" case in this specific problem.

**Suggestions:**
- Consider the case where the same value appears twice
- Think about integer overflow for very large numbers

### 5. Optimal Solution

```python
def twoSum(nums, target):
    """
    Find two numbers that add up to target using hash map.
    
    Time Complexity: O(n)
    Space Complexity: O(n)
    """
    # Hash map to store value -> index mapping
    seen = {}
    
    # Iterate through array once
    for i, num in enumerate(nums):
        # Calculate complement (what we need to find)
        complement = target - num
        
        # Check if complement exists in our hash map
        if complement in seen:
            # Found it! Return both indices
            return [seen[complement], i]
        
        # Haven't found complement yet, store current number
        seen[num] = i
    
    # Problem guarantees solution exists, so we won't reach here
    return []
```

### 6. Code Breakdown

**Section 1 (Lines 1-6): Function Setup**
- **Description:** Function definition and documentation
- **Concepts:** Function design, Documentation
- **Explanation:** Clear function signature with descriptive docstring helps understand purpose and complexity upfront

**Section 2 (Lines 7-8): Initialization**
- **Description:** Create hash map for O(1) lookups
- **Concepts:** Hash Map, Data Structure Selection
- **Explanation:** Using a dictionary allows constant-time lookups instead of linear search

**Section 3 (Lines 10-11): Main Loop**
- **Description:** Single pass through array with enumerate
- **Concepts:** Iteration, Enumerate Pattern
- **Explanation:** enumerate() gives us both index and value, which we need for the answer

**Section 4 (Lines 12-13): Complement Calculation**
- **Description:** Calculate what number would complete the pair
- **Concepts:** Mathematical Transformation, Problem Decomposition
- **Explanation:** If current + x = target, then x = target - current

**Section 5 (Lines 15-17): Hash Map Lookup**
- **Description:** Check if complement was seen before
- **Concepts:** Hash Map Lookup, O(1) Operations
- **Explanation:** Using 'in' operator on dict is O(1) average case

**Section 6 (Lines 19-20): Store Current**
- **Description:** Save current number for future lookups
- **Concepts:** Dynamic Programming, Memoization Pattern
- **Explanation:** Storing past values lets us look them up in constant time

### 7. Key Concepts to Master

1. **Hash Map / Dictionary**
2. **Two-Pass vs One-Pass Algorithms**
3. **Time-Space Tradeoff**
4. **Complement Pattern**

### 8. Concept Deep Dive: Hash Map

**Definition:**
A hash map (dictionary in Python) is a data structure that stores key-value pairs and provides O(1) average-case lookup, insertion, and deletion.

**When to Use:**
- Need fast lookups by key
- Checking if element exists
- Counting occurrences
- Storing relationships between data

**Visual Representation:**
```
Hash Map: nums -> indices
┌─────────┬─────────┐
│   Key   │  Value  │
├─────────┼─────────┤
│    2    │    0    │
│    7    │    1    │
│   11    │    2    │
│   15    │    3    │
└─────────┴─────────┘

Lookup: O(1)
Insert: O(1)
Delete: O(1)
```

**Code Example:**
```python
# Creating a hash map
my_map = {}

# Inserting
my_map[2] = 0
my_map[7] = 1

# Lookup
if 7 in my_map:
    index = my_map[7]  # Returns 1

# Alternative: use .get() with default
index = my_map.get(99, -1)  # Returns -1 if not found
```

**Complexity:**
- Time: O(1) average, O(n) worst case (rare hash collisions)
- Space: O(n) where n is number of key-value pairs

**Common Pitfalls:**
- Forgetting that dictionaries are unordered (before Python 3.7)
- Not handling KeyError when accessing non-existent keys
- Using unhashable types as keys (lists, dictionaries)

**Pro Tips:**
- Use `.get(key, default)` to avoid KeyError
- Use `collections.defaultdict` for automatic default values
- Use `collections.Counter` for counting elements
- Hash maps are perfect for "have I seen this before?" problems

**Related Concepts:**
- Sets (hash maps without values)
- Hash Functions
- Collision Resolution
- Load Factor

### 9. Practice Problems

**Easy Level:**

**Problem 1: Contains Duplicate**
Check if array contains duplicates.
```
Input: [1,2,3,1]
Output: true
```
**Hints:**
- Use a hash set to track seen numbers
- Return true if you see a number twice
**Learning Objective:** Basic hash set usage

**Problem 2: Valid Anagram**
Check if two strings are anagrams.
```
Input: s = "anagram", t = "nagaram"
Output: true
```
**Hints:**
- Count character frequencies using hash map
- Compare the two frequency maps
**Learning Objective:** Hash map for counting

**Problem 3: Two Sum II - Sorted Array**
Same as Two Sum but array is sorted.
```
Input: numbers = [2,7,11,15], target = 9
Output: [1,2]
```
**Hints:**
- Can you use two pointers instead of hash map?
- Start from both ends of array
**Learning Objective:** Choosing right algorithm based on constraints

### 10. Next Steps

After mastering this problem:
1. Try all 3 practice problems
2. Explore "Two Pointers" technique
3. Learn about "Sliding Window" pattern
4. Move to 3Sum problem (Medium)

---

## Session Summary

✅ **Problem Solved:** Two Sum  
✅ **Concepts Learned:** Hash Map, Complement Pattern, Time-Space Tradeoff  
✅ **Complexity Mastered:** O(n) time, O(n) space  
✅ **Ready for:** Similar hash map problems, Two Pointers technique

**Time Investment:** ~30-45 minutes  
**Knowledge Gained:** Core hash map pattern used in 100+ problems

---

This example demonstrates the complete flow from problem selection through concept mastery. Your actual session will be personalized based on YOUR intuition and learning needs!

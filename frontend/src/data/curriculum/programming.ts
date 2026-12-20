import { TextEntry } from "./workplace";

export const programmingTexts: TextEntry[] = [
  {
    id: "programming-js-1",
    title: "JavaScript Function",
    category: "programming",
    text: "function greet(name) { return `Hello, ${name}!`; } const message = greet('TypeERA'); console.log(message);",
  },
  {
    id: "programming-python-1",
    title: "Python Loop",
    category: "programming",
    text: "def sum_numbers(numbers): total = 0 for n in numbers: total += n return total print(sum_numbers([1, 2, 3, 4, 5]))",
  },
  {
    id: "programming-html-1",
    title: "HTML Snippet",
    category: "programming",
    text: "<div class=\"container\"><h1>TypeERA</h1><p>Practice typing real code.</p></div>",
  },
];
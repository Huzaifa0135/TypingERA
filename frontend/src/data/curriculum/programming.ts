import { TextEntry } from "./workplace";

export const programmingTexts: TextEntry[] = [
  {
    id: "programming-js-1",
    title: "JavaScript Function",
    category: "programming",
    text: "function greet(name) { return `Hello, ${name}!`; } const message = greet('TypingERA'); console.log(message);",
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
    text: "<div class=\"container\"><h1>TypingERA</h1><p>Practice typing real code.</p></div>",
  },
  {
    id: "code-react-1",
    title: "React Component",
    category: "programming",
    text: "const [count, setCount] = useState(0); return <button onClick={() => setCount(count + 1)}>Clicked {count} times</button>;",
  },
  {
    id: "code-ts-1",
    title: "TypeScript Types",
    category: "programming",
    text: "interface User { id: number; name: string; role: 'admin' | 'user'; } const users: User[] = await fetchUsers();",
  },
  {
    id: "code-sql-1",
    title: "SQL Query",
    category: "programming",
    text: "SELECT name, wpm, accuracy FROM sessions WHERE wpm > 50 ORDER BY wpm DESC LIMIT 10;",
  },
];

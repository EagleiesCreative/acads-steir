"use client"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Moon, Sun, Plus, Trash2 } from "lucide-react"

const gradeOptions = [
  { value: "A (4)", point: 4 },
  { value: "AB (3.5)", point: 3.5 },
  { value: "B (3.3)", point: 3.3 },
  { value: "BC (3)", point: 3 },
  { value: "C (2.7)", point: 2.7 },
  { value: "D (1.7)", point: 1.7 },
  { value: "E (0.7)", point: 0.7 },
]

type Course = {
  name: string;
  credits: number;
  grade: string;
};

function calculateGPA(courses: Course[]): number | null {
  let totalPoints = 0;
  let totalCredits = 0;
  courses.forEach((course: Course) => {
    const gradeObj = gradeOptions.find((g) => g.value === course.grade);
    if (gradeObj && course.credits > 0) {
      totalPoints += gradeObj.point * course.credits;
      totalCredits += course.credits;
    }
  });
  return totalCredits > 0 ? totalPoints / totalCredits : null;
}

function useTheme() {
  const [theme, setTheme] = useState<string>("light");
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedTheme = window.localStorage.getItem("theme") || "light";
      document.documentElement.classList.remove("light", "dark");
      document.documentElement.classList.add(storedTheme);
      if (storedTheme !== theme) {
        setTheme(storedTheme);
      }
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    if (typeof window !== "undefined") {
      document.documentElement.classList.remove("light", "dark");
      document.documentElement.classList.add(newTheme);
      window.localStorage.setItem("theme", newTheme);
    }
  };
  return [theme, toggleTheme] as const;
}

export default function CalculatorPage() {
  const [courses, setCourses] = useState<Course[]>([
    { name: "Mathematics", credits: 4, grade: "A (4)" },
    { name: "Physics", credits: 3, grade: "B (3.3)" },
    { name: "Chemistry", credits: 3, grade: "C (2.7)" },
    { name: "Computational Thinking", credits: 2, grade: "AB (3.5)" },
    { name: "Sustainability", credits: 2, grade: "B (3.3)" },
    { name: "Bahasa Indonesia", credits: 2, grade: "B (3.3)" },
    { name: "Physics Lab", credits: 1, grade: "B (3.3)" },
    { name: "Chemistry Lab", credits: 1, grade: "B (3.3)" },
    
  ])
  const [courseName, setCourseName] = useState("")
  const [credits, setCredits] = useState("")
  const [grade, setGrade] = useState(gradeOptions[0].value)
  const [prevGpa, setPrevGpa] = useState("")
  const [prevCredits, setPrevCredits] = useState("")
  const [theme, toggleTheme] = useTheme();

  const gpa = calculateGPA(courses)
  const totalCredits = courses.reduce((sum, course) => sum + (course.credits || 0), 0)

  const calculateCumulativeGPA = () => {
    const prevGpaNum = parseFloat(prevGpa)
    const prevCreditsNum = parseInt(prevCredits)
    if (isNaN(prevGpaNum) || isNaN(prevCreditsNum) || prevGpaNum <= 0 || prevCreditsNum <= 0) return null
    const currentPoints = gpa && totalCredits ? gpa * totalCredits : 0
    return (prevGpaNum * prevCreditsNum + currentPoints) / (prevCreditsNum + totalCredits)
  }
  const cumulativeGpa = calculateCumulativeGPA()

  const addCourse = () => {
    if (courseName && credits && grade) {
      setCourses([
        ...courses,
        {
          name: courseName,
          credits: parseFloat(credits),
          grade,
        },
      ])
      setCourseName("")
      setCredits("")
      setGrade(gradeOptions[0].value)
    }
  }
  
  const removeCourse = (index: number) => {
    setCourses(courses.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-50 transition-colors duration-300">
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">GPA Calculator</h1>
          <Button variant="ghost" size="icon" onClick={toggleTheme}>
            <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>
        </header>

        <div className="grid gap-8 md:grid-cols-3">
          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Courses</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Course Name</TableHead>
                      <TableHead className="w-24 text-center">Credits</TableHead>
                      <TableHead className="w-32 text-center">Grade</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {courses.map((course, idx) => (
                      <TableRow key={idx}>
                        <TableCell>
                          <Input
                            value={course.name}
                            onChange={e => {
                              const updated = [...courses];
                              updated[idx].name = e.target.value;
                              setCourses(updated);
                            }}
                            className="grow"
                          />
                        </TableCell>
                        <TableCell className="text-center">
                          <Input
                            type="number"
                            value={course.credits}
                            onChange={e => {
                              const updated = [...courses];
                              updated[idx].credits = parseFloat(e.target.value);
                              setCourses(updated);
                            }}
                            className="w-24 text-center"
                          />
                        </TableCell>
                        <TableCell className="text-center">
                          <Select value={course.grade} onValueChange={value => {
                            const updated = [...courses];
                            updated[idx].grade = value;
                            setCourses(updated);
                          }}>
                            <SelectTrigger className="w-32">
                              <SelectValue placeholder="Grade" />
                            </SelectTrigger>
                            <SelectContent>
                              {gradeOptions.map((g) => (
                                <SelectItem key={g.value} value={g.value}>{g.value}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" onClick={() => removeCourse(idx)}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
              <CardFooter className="flex flex-col sm:flex-row gap-2 pt-6">
                <Input placeholder="Course Name" value={courseName} onChange={(e) => setCourseName(e.target.value)} className="grow"/>
                <Input type="number" placeholder="Credits" value={credits} onChange={(e) => setCredits(e.target.value)} className="w-24"/>
                <Select value={grade} onValueChange={setGrade}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Grade" />
                  </SelectTrigger>
                  <SelectContent>
                    {gradeOptions.map((g) => (
                      <SelectItem key={g.value} value={g.value}>{g.value}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={addCourse} className="w-full sm:w-auto">
                  <Plus className="h-4 w-4 mr-2" /> Add
                </Button>
              </CardFooter>
            </Card>
          </div>

          <div className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Semester GPA</CardTitle>
              </CardHeader>
              <CardContent className="flex items-baseline justify-center space-x-2">
                <span className="text-5xl font-bold">{gpa !== null ? gpa.toFixed(2) : "-"}</span>
                <span className="text-gray-500 dark:text-gray-400">/ 4.0</span>
              </CardContent>
              <CardFooter className="text-center text-sm text-gray-500 dark:text-gray-400">
                Based on {totalCredits} credits
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Cumulative GPA</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Previous GPA</label>
                    <Input type="number" step="0.01" min="0" max="4" value={prevGpa} onChange={e => setPrevGpa(e.target.value)} placeholder="e.g., 3.5" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Previous Credits</label>
                    <Input type="number" min="0" value={prevCredits} onChange={e => setPrevCredits(e.target.value)} placeholder="e.g., 24" />
                  </div>
                </div>
              </CardContent>
              {cumulativeGpa !== null && (
                <CardFooter className="flex-col items-center pt-4">
                   <div className="flex items-baseline justify-center space-x-2">
                    <span className="text-4xl font-bold">{!isNaN(cumulativeGpa) ? cumulativeGpa.toFixed(2) : "-"}</span>
                    <span className="text-gray-500 dark:text-gray-400">/ 4.0</span>
                  </div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    Based on {(parseInt(prevCredits) || 0) + totalCredits} total credits
                  </span>
                </CardFooter>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

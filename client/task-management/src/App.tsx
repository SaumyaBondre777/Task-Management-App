import { useState, useMemo } from "react";
import HomePage from "./pages/HomePage";
import CreateTask from "./pages/createTask";
import { useEffect } from "react";

function App() {
  const [showForm, setShowForm] = useState(false);
  const [listOfCategories, setListOfCategories] = useState<string[]>([]);
  const [currentProject, setCurrentProject] = useState("");
  const [taskList, setTaskList] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [editTaskId, setEditTaskId] = useState("");

  // Calculate category counts dynamically whenever taskList changes
  const taskListHash = useMemo(() => {
    const counts = new Map();
    taskList.forEach((task: any) => {
      if (task.category) {
        counts.set(task.category, (counts.get(task.category) || 0) + 1);
      }
    });
    return counts;
  }, [taskList]);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await fetch("http://localhost:3000/tasks");
        const data = await response.json();

        setTaskList(data);

        // Calculate unique categories for the sidebar
        const uniqueCategories = new Set<string>();
        data.forEach((task: any) => {
          if (task.category) {
            uniqueCategories.add(task.category);
          }
        });
        setListOfCategories(Array.from(uniqueCategories));
      } catch (error) {
        console.error("Error fetching tasks:", error);
      }
    };

    fetchTasks();
  }, []); // Initial load only

  // Sync listOfCategories with taskList changes
  useEffect(() => {
    if (taskList.length > 0) {
      const uniqueCategories = new Set<string>();
      taskList.forEach((task: any) => {
        if (task.category) {
          uniqueCategories.add(task.category);
        }
      });
      // We only update if the size differs or if specific items differ to avoid infinite loops if it were a complex object,
      // but here we just set it.
      // Ideally we merge with existing to keep order? Or just overwrite?
      // Overwrite is safer for "deletion".
      setListOfCategories(Array.from(uniqueCategories));
    } else {
      // If no tasks, maybe clear categories?
      // Or keep them? User said "delete ALL tasks", so categories should probably go.
      setListOfCategories([]);
    }
  }, [taskList]);

  return showForm ? (
    <CreateTask
      showForm={showForm}
      listOfCategories={listOfCategories}
      setListOfCategories={setListOfCategories}
      setShowForm={setShowForm}
      tasks={taskList}
      setTaskList={setTaskList}
      editMode={editMode}
      setEditMode={setEditMode}
      editTaskId={editTaskId}
      setEditTaskId={setEditTaskId}
    />
  ) : (
    <HomePage
      showForm={showForm}
      tasksList={taskList}
      setTaskList={setTaskList}
      currentProject={currentProject}
      setCurrentProject={setCurrentProject}
      listOfCategories={listOfCategories}
      setShowForm={setShowForm}
      taskListHash={taskListHash}
      editMode={editMode}
      setEditMode={setEditMode}
      editTaskId={editTaskId}
      setEditTaskId={setEditTaskId}
    />
  );
}

export default App;

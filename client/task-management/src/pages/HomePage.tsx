import React from "react";
import Navbar from "../components/Navbar";

function HomePage(props: any) {
  const [sidebarWidth, setSidebarWidth] = React.useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("sidebarWidth");
      return saved ? parseInt(saved) : 280;
    }
    return 280;
  });
  const [isResizing, setIsResizing] = React.useState(false);
  const sidebarRef = React.useRef<HTMLDivElement>(null);
  const startResizing = React.useCallback(
    (mouseDownEvent: React.MouseEvent) => {
      mouseDownEvent.preventDefault();
      setIsResizing(true);
    },
    []
  );

  const stopResizing = React.useCallback(() => {
    setIsResizing(false);
  }, []);

  const resize = React.useCallback(
    (mouseMoveEvent: MouseEvent) => {
      if (isResizing) {
        const newWidth =
          mouseMoveEvent.clientX -
          (sidebarRef.current?.getBoundingClientRect().left || 0);
        if (newWidth > 200 && newWidth < 600) {
          setSidebarWidth(newWidth);
        }
      }
    },
    [isResizing]
  );

  const handleCategoryClick = (category: string) => {
    props.setCurrentProject(category);
  };
  React.useEffect(() => {
    window.addEventListener("mousemove", resize);
    window.addEventListener("mouseup", stopResizing);
    return () => {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
    };
  }, [resize, stopResizing]);

  React.useEffect(() => {
    localStorage.setItem("sidebarWidth", sidebarWidth.toString());
  }, [sidebarWidth]);

  const handleAddTaskClick = () => {
    if (props.showForm != true) {
      props.setShowForm(true);
    } else {
      props.setShowForm(false);
    }
  };
  const deleteTask = async (taskId: string) => {
    try {
      const response = await fetch(`http://localhost:3000/tasks/${taskId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Failed to delete task");
      }
      props.setTaskList((prevTasks: any) =>
        prevTasks.filter((task: any) => task._id !== taskId)
      );
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  const handleEditTaskClick = (taskId: string) => {
    props.setShowForm(true);
    props.setEditMode(true);
    props.setEditTaskId(taskId);
  };

  const handleTaskToggle = async (taskId: string, checked: boolean) => {
    const newStatus = checked ? "completed" : "pending";
    try {
      const response = await fetch(`http://localhost:3000/tasks/${taskId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      });
      if (!response.ok) {
        throw new Error("Failed to update task");
      }
      props.setTaskList((prevTasks: any) =>
        prevTasks.map((task: any) =>
          task._id === taskId ? { ...task, status: newStatus } : task
        )
      );
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };
  return (
    <div
      className="relative flex h-screen w-full flex-col bg-background dark group/design-root overflow-hidden"
      style={
        {
          "--checkbox-tick-svg":
            "url('data:image/svg+xml,%3csvg viewBox=%270 0 16 16%27 fill=%27rgb(15,17,21)%27 xmlns=%27http://www.w3.org/2000/svg%27%3e%3cpath d=%27M12.207 4.793a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0l-2-2a1 1 0 011.414-1.414L6.5 9.086l4.293-4.293a1 1 0 011.414 0z%27/%3e%3c/svg%3e')",
          fontFamily: 'Manrope, "Noto Sans", sans-serif',
        } as React.CSSProperties
      }
    >
      <div className="layout-container flex h-full grow flex-col">
        <Navbar />
        <div className="flex flex-1 overflow-hidden">
          <div
            ref={sidebarRef}
            className="flex-shrink-0 flex flex-col border-r border-border bg-background-dark overflow-y-auto"
            style={{ width: sidebarWidth }}
          >
            {/* Sidebar Content */}
            <h3 className="text-text-main text-lg font-bold leading-tight tracking-[-0.015em] px-4 pb-2 pt-4 mb-4 text-center">
              Categories
            </h3>

            {(props.listOfCategories || []).map(
              (category: string, index: number) => (
                <div
                  key={index}
                  className="flex items-center gap-4 bg-background-dark px-4 min-h-14 cursor-pointer hover:bg-surface transition-colors"
                  title={category}
                  onClick={() => handleCategoryClick(category)}
                >
                  <div className="text-text-main flex items-center justify-center rounded-lg bg-surface shrink-0 size-10">
                    <span className="material-symbols-outlined">folder</span>
                  </div>
                  <p className="text-text-main text-base font-normal leading-normal flex-1 truncate">
                    {category}
                  </p>
                </div>
              )
            )}

            {(!props.listOfCategories ||
              props.listOfCategories.length === 0) && (
              <div className="px-4 text-center text-text-muted text-sm italic">
                No categories found.
              </div>
            )}
          </div>

          {/* Resizer Handle */}
          <div
            className="w-1 cursor-col-resize hover:bg-primary active:bg-primary transition-colors z-10 flex-shrink-0"
            onMouseDown={startResizing}
          />

          <div className="flex-1 flex flex-col bg-background overflow-y-auto">
            <div
              className={`flex flex-wrap justify-between items-center gap-4 p-6 border-b border-border sticky top-0 bg-background z-10`}
            >
              <h2 className="text-text-main text-xl font-bold leading-tight flex items-center gap-3">
                {props.currentProject}
                {props.currentProject !== "" && (
                  <span className="text-sm font-medium text-primary bg-surface-highlight rounded-full px-2.5 py-0.5">
                    {props.taskListHash.get(props.currentProject) || 0}
                  </span>
                )}
              </h2>

              <div className="flex items-center gap-2">
                <button
                  className="text-text-main flex items-center justify-center h-10 px-4 rounded-lg bg-surface hover:bg-surface-highlight transition-colors gap-2 text-sm font-medium"
                  onClick={handleAddTaskClick}
                >
                  <span className="material-symbols-outlined text-lg">add</span>
                  <span>New Task</span>
                </button>
                {/* <button className="text-text-main flex items-center justify-center h-10 w-10 rounded-lg bg-surface hover:bg-surface-highlight transition-colors">
                  <span className="material-symbols-outlined text-lg">
                    filter_list
                  </span>
                </button>
                <button className="text-text-main flex items-center justify-center h-10 w-10 rounded-lg bg-surface hover:bg-surface-highlight transition-colors">
                  <span className="material-symbols-outlined text-lg">
                    swap_vert
                  </span>
                </button> */}
              </div>
            </div>

            <div className="p-6 flex flex-col gap-4">
              {props.tasksList.length === 0 || props.currentProject === "" ? (
                <div className="flex flex-col items-center justify-center py-20 text-text-muted opacity-50">
                  <span className="material-symbols-outlined text-6xl mb-4">
                    task
                  </span>
                  <p className="text-lg">
                    No tasks found. Create one to get started!
                  </p>
                </div>
              ) : (
                props.tasksList.map(
                  (task: any) =>
                    task.category === props.currentProject && (
                      <div
                        key={task._id}
                        className="group basis-full flex items-start gap-4 bg-surface/50 border border-border p-4 rounded-xl hover:border-primary/50 transition-all hover:shadow-lg hover:shadow-primary/5"
                      >
                        <input
                          className="mt-2 h-5 w-5 self-center rounded-full border-border border-2 bg-transparent text-primary checked:bg-primary checked:border-primary checked:bg-[image:var(--checkbox-tick-svg)] focus:ring-1 focus:ring-primary focus:border-primary focus:outline-none shrink-0 cursor-pointer"
                          type="checkbox"
                          checked={task.status === "completed"}
                          onChange={(e) =>
                            handleTaskToggle(task._id, e.target.checked)
                          }
                        />
                        <div className="flex-1 flex justify-center flex-col gap-1">
                          <h2 className="text-text-main mt-3 text-base font-semibold leading-normal group-hover:text-primary transition-colors">
                            {task.title}
                          </h2>
                          <p className="text-text-muted text-sm leading-relaxed line-clamp-2">
                            {task.description}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-xs font-bold px-2 py-1 rounded-full ${
                                task.status === "completed"
                                  ? "text-green-400 bg-green-400/10"
                                  : "text-amber-500 bg-amber-500/10"
                              }`}
                            >
                              {task.status || "Pending"}
                            </span>
                            {task.dueAt && (
                              <span className="text-xs font-medium text-text-muted bg-surface-highlight px-2 py-1 rounded-md">
                                {new Date(task.dueAt).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              className="text-text-muted hover:text-red-400 transition-colors p-1 group-hover:opacity-100"
                              onClick={() => deleteTask(task._id)}
                              title="Delete Task"
                            >
                              <span className="material-symbols-outlined text-xl">
                                delete
                              </span>
                            </button>
                            <button
                              className="text-text-muted hover:text-red-400 transition-colors p-1 group-hover:opacity-100"
                              onClick={() => handleEditTaskClick(task._id)}
                              title="Edit Task"
                            >
                              <span className="material-symbols-outlined text-xl">
                                edit
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;

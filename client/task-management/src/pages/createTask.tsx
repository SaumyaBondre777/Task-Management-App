import React from "react";
import { useState } from "react";
function CreateTask(props: any) {
  const handleCancel = () => {
    props.setShowForm(false);
    if (props.setEditMode) props.setEditMode(false);
    if (props.setEditTaskId) props.setEditTaskId("");
  };

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(props.listOfCategories[0]);
  const [dueDate, setDueDate] = useState("");

  React.useEffect(() => {
    if (props.editMode && props.editTaskId) {
      const taskToEdit = props.tasks.find(
        (t: any) => t._id === props.editTaskId
      );
      if (taskToEdit) {
        setTitle(taskToEdit.title);
        setDescription(taskToEdit.description || "");
        setCategory(taskToEdit.category);
        if (taskToEdit.dueAt) {
          // Format date to YYYY-MM-DD for input[type='date']
          setDueDate(new Date(taskToEdit.dueAt).toISOString().split("T")[0]);
        }
      }
    }
  }, [props.editMode, props.editTaskId, props.tasks]);

  const handleAddTaskClick = async () => {
    // Validation
    if (!title.trim() || !category) {
      alert("Please fill in all fields (Title, Category) before saving.");
      return;
    }

    const taskPayload = {
      title,
      description,
      status: "pending",
      category,
      dueAt: dueDate,
    };

    try {
      if (props.editMode && props.editTaskId) {
        // Update existing task
        const response = await fetch(
          `http://localhost:3000/tasks/${props.editTaskId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(taskPayload),
          }
        );

        if (!response.ok) throw new Error("Failed to update task");

        const updatedTask = await response.json();

        // Update local state
        props.setTaskList((prevTasks: any) =>
          prevTasks.map((t: any) =>
            t._id === props.editTaskId ? updatedTask : t
          )
        );

        // Reset Edit Mode
        if (props.setEditMode) props.setEditMode(false);
        if (props.setEditTaskId) props.setEditTaskId("");
      } else {
        // Create new task
        const response = await fetch("http://localhost:3000/tasks", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(taskPayload),
        });

        if (!response.ok) throw new Error("Failed to create task");

        const newTask = await response.json();

        // Add to local state
        props.setTaskList((prevTasks: any) => [...prevTasks, newTask]);
      }

      props.setShowForm(false);
    } catch (error) {
      console.error("Error saving task:", error);
      alert("An error occurred while saving the task.");
    }
  };
  return (
    <div
      className="relative flex h-auto min-h-screen w-full flex-col bg-background-primary group/design-root overflow-x-hidden"
      style={
        {
          "--select-button-svg":
            "url('data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2724px%27 height=%2724px%27 fill=%27rgb(156,163,175)%27 viewBox=%270 0 256 256%27%3e%3cpath d=%27M181.66,170.34a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-48-48a8,8,0,0,1,11.32-11.32L128,212.69l42.34-42.35A8,8,0,0,1,181.66,170.34Zm-96-84.68L128,43.31l42.34,42.35a8,8,0,0,0,11.32-11.32l-48-48a8,8,0,0,0-11.32,0l-48,48A8,8,0,0,0,85.66,85.66Z%27%3e%3c/path%3e%3c/svg%3e')",
          fontFamily: 'Manrope, "Noto Sans", sans-serif',
        } as React.CSSProperties
      }
    >
      <div className="layout-container flex h-full grow flex-col">
        <div className="px-40 flex flex-1 justify-center py-5">
          <div className="layout-content-container flex flex-col w-[512px] max-w-[30rem] py-5 gap-5 flex-1">
            <div className="flex flex-wrap justify-between gap-3 p-4">
              <p className="text-text-main tracking-light text-[32px] font-bold leading-tight min-w-72">
                {props.editMode ? "Edit Task" : "Create Task"}
              </p>
            </div>
            <div className="flex max-w-[480px] flex-wrap items-end gap-4 px-4 py-3">
              <label className="flex flex-col min-w-40 flex-1">
                <input
                  placeholder="Task Title"
                  className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-text-main focus:outline-0 focus:ring-1 focus:ring-primary border border-border bg-surface-highlight focus:border-primary h-14 placeholder:text-text-muted p-4 text-base font-normal leading-normal transition-all"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                  }}
                />
              </label>
            </div>
            <div className="flex max-w-[480px] flex-wrap items-end gap-4 px-4 py-3">
              <label className="flex flex-col min-w-40 flex-1">
                <textarea
                  placeholder="Description"
                  className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-text-main focus:outline-0 focus:ring-1 focus:ring-primary border border-border bg-surface-highlight focus:border-primary min-h-36 placeholder:text-text-muted p-4 text-base font-normal leading-normal transition-all"
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                  }}
                ></textarea>
              </label>
            </div>
            <div className="flex max-w-[480px] flex-wrap items-end gap-4 px-4 py-3">
              <label className="flex flex-col min-w-40 flex-1">
                <select
                  className="form-input flex w-full min-w-0 text-text-muted flex-1 resize-none overflow-hidden rounded-lg  focus:outline-0 focus:ring-1 focus:ring-primary border border-border bg-surface-highlight focus:border-primary h-14 placeholder:text-text-muted p-4 text-base font-normal leading-normal placeholder:text-text-muted transition-all"
                  value={category || ""}
                  onChange={(e) => {
                    const selectedValue = e.target.value;
                    if (selectedValue === "___NEW_CATEGORY___") {
                      const newCat = prompt("Enter new category name:");
                      if (newCat && newCat.trim() !== "") {
                        props.setListOfCategories([
                          ...props.listOfCategories,
                          newCat.trim(),
                        ]);
                        setCategory(newCat.trim());
                      } else {
                        // Reset if cancelled or empty
                        setCategory(props.listOfCategories[0] || "");
                      }
                    } else {
                      setCategory(selectedValue);
                    }
                  }}
                >
                  <option value="" disabled>
                    Select Category
                  </option>
                  {Array.from(new Set(props.listOfCategories || [])).map(
                    (cat: any) => (
                      <option
                        key={cat}
                        value={cat}
                        className="bg-surface text-text-main"
                      >
                        {cat}
                      </option>
                    )
                  )}
                  <option
                    value="___NEW_CATEGORY___"
                    className="bg-surface text-primary font-bold"
                  >
                    + New Category
                  </option>
                </select>
              </label>
            </div>
            <div className="flex max-w-[480px] flex-wrap items-end gap-4 px-4 py-3">
              <label className="flex flex-col min-w-40 flex-1">
                <div className="flex w-full flex-1 space-around rounded-lg ">
                  <input
                    type="date"
                    placeholder="Due Date"
                    className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-text-main focus:outline-0 focus:ring-1 focus:ring-primary border border-border bg-surface-highlight h-14 placeholder:text-text-muted p-4 border-r-0 pr-2 text-base font-normal leading-normal transition-all
        [color-scheme:dark]    /* Ensures the native date picker matches dark UI */
        "
                    style={{ alignContent: "center" }}
                    onChange={(e) => {
                      setDueDate(e.target.value);
                    }}
                  />
                </div>
              </label>
            </div>

            <div className="flex justify-stretch">
              <div className="flex flex-1 gap-3 flex-wrap px-4 py-3 justify-center">
                <button
                  className="flex min-w-[84px] flex-1 max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-surface hover:bg-surface-highlight border border-border text-text-main text-sm font-bold leading-normal tracking-[0.015em] transition-all"
                  onClick={handleCancel}
                >
                  <span className="truncate">Cancel</span>
                </button>
                <button
                  className="flex min-w-[84px] flex-1 bg-background-dark max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 hover:bg-black text-white text-sm font-bold leading-normal tracking-[0.015em] transition-all"
                  onClick={handleAddTaskClick}
                >
                  <span className="truncate">Save</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateTask;

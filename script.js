document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("box-container");
  const button = document.getElementById("new-box-button");
  const form = document.getElementById("color-form");
  const colorInput = document.getElementById("color-input");

  let boxColor = localStorage.getItem("boxColor") || "#3498db";
  let counter = parseInt(localStorage.getItem("counter")) || 1;
  let notes = JSON.parse(localStorage.getItem("notes")) || [];

  colorInput.value = boxColor;

  function saveToStorage() {
    localStorage.setItem("boxColor", boxColor);
    localStorage.setItem("counter", counter);
    localStorage.setItem("notes", JSON.stringify(notes));
  }

  function renderNotes() {
    container.innerHTML = "";
    notes.forEach(note => {
      const box = createBoxElement(note);
      container.appendChild(box);
    });
  }

  function createBoxElement(note) {
    const box = document.createElement("div");
    box.classList.add("box");
    box.style.backgroundColor = note.color;

    box.textContent = note.text;
    box.dataset.id = note.id;

    return box;
  }

  function addBox() {
    const note = {
      id: counter,
      text: `Note ${counter}`,
      color: boxColor
    };

    notes.push(note);
    counter++;

    saveToStorage();
    renderNotes();
  }

  // Change color
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    boxColor = colorInput.value;

    notes = notes.map(note => ({
      ...note,
      color: boxColor
    }));

    colorInput.value = "";
    saveToStorage();
    renderNotes();
  });

  // Add note
  button.addEventListener("click", addBox);

  document.addEventListener("keydown", (e) => {
    if ((e.key === "n" || e.key === "N") && e.target !== colorInput) {
      addBox();
    }
  });

  //  Double click = delete 
  document.addEventListener("dblclick", (e) => {
    if (e.target.classList.contains("box")) {
      const id = parseInt(e.target.dataset.id);
      notes = notes.filter(note => note.id !== id);

      saveToStorage();
      renderNotes();
    }
  });

  // Hover → coordinates
  document.addEventListener("mouseover", (e) => {
    if (e.target.classList.contains("box")) {
      e.target.dataset.originalText = e.target.textContent;
      e.target.textContent = `(${e.pageX}, ${e.pageY})`;
    }
  });

  document.addEventListener("mouseout", (e) => {
    if (e.target.classList.contains("box")) {
      e.target.textContent = e.target.dataset.originalText;
    }
  });

  //  Inline editing 
  document.addEventListener("click", (e) => {
    if (e.target.classList.contains("box")) {
      const box = e.target;
      const id = parseInt(box.dataset.id);

      // Make editable
      box.setAttribute("contenteditable", "true");
      box.focus();

      // Save on blur (when user clicks away)
      box.addEventListener("blur", () => {
        box.removeAttribute("contenteditable");

        const updatedText = box.textContent;

        const note = notes.find(n => n.id === id);
        if (note) {
          note.text = updatedText;
          saveToStorage();
        }
      }, { once: true });
    }
  });

  renderNotes();
});
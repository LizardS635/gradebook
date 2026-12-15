
document.addEventListener("DOMContentLoaded", () => {
  const classSelect = document.getElementById("classSelect");
  const subjectSelect = document.getElementById("subjectSelect");

  if (!classSelect || !subjectSelect) return;

  // Добавляем кнопки управления справочниками
  const controls = classSelect.closest(".controls");

  const classButton = document.createElement("button");
  classButton.textContent = "Добавить класс";
  classButton.className = "secondary";

  const subjectButton = document.createElement("button");
  subjectButton.textContent = "Добавить предмет";
  subjectButton.className = "secondary";

  controls.append(classButton, subjectButton);

  async function loadOptions(select, table, placeholder) {
    const { data, error } = await supabaseClient
      .from(table)
      .select("id, name")
      .order("name");

    if (error) {
      console.error("Ошибка загрузки " + table, error);
      alert("Не удалось загрузить список: " + error.message);
      return;
    }

    select.innerHTML = "";

    const firstOption = document.createElement("option");
    firstOption.value = "";
    firstOption.textContent = placeholder;
    select.appendChild(firstOption);

    data.forEach(item => {
      const option = document.createElement("option");
      option.value = item.id;
      option.textContent = item.name;
      select.appendChild(option);
    });
  }

  async function loadAll() {
    await loadOptions(
      classSelect,
      "gradebook_classes",
      "Выберите класс"
    );

    await loadOptions(
      subjectSelect,
      "gradebook_subjects",
      "Выберите предмет"
    );
  }

  async function addItem(table, label, select, placeholder) {
    const name = prompt("Введите название: ");

    if (name === null) return;

    const cleanName = name.trim();

    if (!cleanName) {
      alert("Название не может быть пустым.");
      return;
    }

    const { error } = await supabaseClient
      .from(table)
      .insert({ name: cleanName });

    if (error) {
      if (error.code === "23505") {
        alert("Такое название уже существует.");
      } else {
        alert("Не удалось добавить запись: " + error.message);
      }
      return;
    }

    await loadOptions(select, table, placeholder);
    alert(label + " добавлен.");

    const addedOption = Array.from(select.options).find(
      option => option.textContent === cleanName
    );

    if (addedOption) {
      select.value = addedOption.value;
    }
  }

  classButton.addEventListener("click", () => {
    addItem(
      "gradebook_classes",
      "Класс",
      classSelect,
      "Выберите класс"
    );
  });

  subjectButton.addEventListener("click", () => {
    addItem(
      "gradebook_subjects",
      "Предмет",
      subjectSelect,
      "Выберите предмет"
    );
  });

  // Загружаем справочники только после успешного входа
  document.addEventListener("gradebook:authenticated", loadAll);
});

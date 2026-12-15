
const classSelect = document.getElementById("classSelect");
const subjectSelect = document.getElementById("subjectSelect");

if (classSelect && subjectSelect) {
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
      alert("Ошибка загрузки: " + error.message);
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
    const name = prompt("Введите название:");

    if (name === null) return;

    const cleanName = name.trim();

    if (!cleanName) {
      alert("Название не может быть пустым.");
      return;
    }

    const { data, error } = await supabaseClient
      .from(table)
      .insert({ name: cleanName })
      .select("id, name")
      .single();

    if (error) {
      alert("Ошибка сохранения: " + error.message);
      return;
    }

    await loadOptions(select, table, placeholder);
    select.value = data.id;

    alert(label + " успешно добавлен.");
  }

  classButton.addEventListener("click", () => {
    addItem("gradebook_classes", "Класс", classSelect, "Выберите класс");
  });

  subjectButton.addEventListener("click", () => {
    addItem("gradebook_subjects", "Предмет", subjectSelect, "Выберите предмет");
  });

  // Загружаем справочники при восстановлении или получении сессии.
  supabaseClient.auth.onAuthStateChange((event, session) => {
    if (session) {
      setTimeout(loadAll, 0);
    }
  });
}

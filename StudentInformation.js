let student = [];
let currentPage = 1;
const studentsPerPage = 5;

let highlightedRow = null;

function createstudent(id, image, name, age, grade) {
    return {
        id,
        image,
        name,
        age,
        grade
    };
}

function getRandomImage() {
    const randomNum = Math.floor(Math.random() * 10) + 1;

    return `https://picsum.photos/id/${randomNum * 10}/60/60`;
}

function addstudent() {
    const id = document.getElementById("studentId").value.trim();
    const name = document.getElementById("studentname").value.trim();
    const age = document.getElementById("studentage").value.trim();
    const grade = document.getElementById("studentgrade").value.trim();

    const error = document.getElementById("one");

    if (!id || !name || !age || !grade) {
        error.textContent = " - Please enter all details!";
        return;
    }

    error.textContent = "";

    const existingStudent = student.find(
        (student) => student.id === id
    );

    if (existingStudent) {
        alert("Student with this ID already exists!");
        return;
    }

    const image = getRandomImage();

    const newStudent = createstudent(
        id,
        image,
        name,
        age,
        grade
    );

    student.push(newStudent);

    clearform();

    document.getElementById("studentId").focus();

    updatePdfButton();

    displaystudent(currentPage);
}

function clearform() {

    document.getElementById("studentId").value = "";
    document.getElementById("studentname").value = "";
    document.getElementById("studentage").value = "";
    document.getElementById("studentgrade").value = "";

    document.getElementById("studentId").readOnly = false;

    removeHighlight();
}

function removeHighlight() {

    if (highlightedRow) {
        highlightedRow.classList.remove("editing-row");
        highlightedRow = null;
    }
}

function updatestudent() {

    const id = document.getElementById("studentId").value.trim();
    const name = document.getElementById("studentname").value.trim();
    const age = document.getElementById("studentage").value.trim();
    const grade = document.getElementById("studentgrade").value.trim();

    if (!id || !name || !age || !grade) {
        document.getElementById("one").textContent =
            " - Please enter all details!";

        return;
    }

    document.getElementById("one").textContent = "";

    const studentIndex = student.findIndex(
        (student) => student.id === id
    );

    if (studentIndex === -1) {
        alert("Student not found!");
        return;
    }

    student[studentIndex].name = name;
    student[studentIndex].age = age;
    student[studentIndex].grade = grade;

    clearform();

    displaystudent(currentPage);
}

function deletestudent(id) {
    const studentIndex = student.findIndex(
        (student) => student.id === id
    );

    if (studentIndex === -1) {
        return;
    }

    const confirmDelete = confirm(
        "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) {
        return;
    }

    student.splice(studentIndex, 1);

    removeHighlight();

    const totalPages = Math.ceil(
        student.length / studentsPerPage
    );

    if (currentPage > totalPages && totalPages > 0) {
        currentPage = totalPages;
    }

    if (student.length === 0) {
        currentPage = 1;
    }

    updatePdfButton();

    displaystudent(currentPage);
}

function editstudent(id, row) {

    removeHighlight();

    highlightedRow = row;
    highlightedRow.classList.add("editing-row");

    const selectedStudent = student.find(
        (student) => student.id === id
    );

    if (!selectedStudent) {
        return;
    }

    document.getElementById("studentId").value =
        selectedStudent.id;

    document.getElementById("studentname").value =
        selectedStudent.name;

    document.getElementById("studentage").value =
        selectedStudent.age;

    document.getElementById("studentgrade").value =
        selectedStudent.grade;

    document.getElementById("studentId").readOnly = true;

    document.querySelector(".form-card").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function displaystudent(page = 1) {
    const tableBody = document
        .getElementById("studenttable")
        .getElementsByTagName("tbody")[0];

    tableBody.innerHTML = "";

    const startIndex =
        (page - 1) * studentsPerPage;

    const endIndex =
        startIndex + studentsPerPage;

    const paginatedStudents =
        student.slice(startIndex, endIndex);

    paginatedStudents.forEach((studentData) => {

        const row = tableBody.insertRow();

        row.insertCell(0).textContent =
            studentData.id;

        const imageCell = row.insertCell(1);

        const image = document.createElement("img");

        image.src = studentData.image;
        image.crossOrigin = "anonymous";
        image.alt = `Student image of ${studentData.name}`;

        image.classList.add("student-image");

        imageCell.appendChild(image);

        row.insertCell(2).textContent =
            studentData.name;

        row.insertCell(3).textContent =
            studentData.age;

        row.insertCell(4).textContent =
            studentData.grade;

        const actionCell = row.insertCell(5);

        actionCell.classList.add("action-buttons");

        const deleteButton =
            document.createElement("button");

        deleteButton.type = "button";
        deleteButton.textContent = "Delete";

        deleteButton.classList.add("delete-btn");

        deleteButton.addEventListener("click", () => {
            deletestudent(studentData.id);
        });
        
        const editButton =
            document.createElement("button");

        editButton.type = "button";

        editButton.innerHTML =
            '<i class="fa-solid fa-pen-to-square"></i>';

        editButton.setAttribute(
            "aria-label",
            `Edit ${studentData.name}`
        );

        editButton.classList.add("edit-btn");

        editButton.addEventListener("click", () => {
            editstudent(studentData.id, row);
        });

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

    });

    createPaginationButtons();
}

function createPaginationButtons() {

    const oldPagination =
        document.getElementById("pagination");

    if (oldPagination) {
        oldPagination.remove();
    }

    const totalPages = Math.ceil(
        student.length / studentsPerPage
    );

    if (totalPages <= 1) {
        return;
    }

    const paginationDiv =
        document.createElement("div");

    paginationDiv.id = "pagination";

    paginationDiv.classList.add("pagination");

    const prevButton =
        document.createElement("button");

    prevButton.type = "button";
    prevButton.textContent = "Prev";

    prevButton.classList.add("page-btn", "prev-btn");

    prevButton.disabled = currentPage === 1;

    prevButton.addEventListener("click", () => {

        if (currentPage > 1) {
            currentPage--;
            displaystudent(currentPage);
        }
    });

    paginationDiv.appendChild(prevButton);

    const maxVisiblePages = 5;

    let startPage = Math.max(
        1,
        currentPage - Math.floor(maxVisiblePages / 2)
    );

    let endPage = Math.min(
        totalPages,
        startPage + maxVisiblePages - 1
    );

    if (
        endPage - startPage <
        maxVisiblePages - 1
    ) {
        startPage = Math.max(
            1,
            endPage - maxVisiblePages + 1
        );
    }

    for (
        let page = startPage;
        page <= endPage;
        page++
    ) {

        const pageButton =
            document.createElement("button");

        pageButton.type = "button";

        pageButton.textContent = page;

        pageButton.classList.add("page-btn");

        if (page === currentPage) {
            pageButton.classList.add("active");
        }

        pageButton.addEventListener("click", () => {

            currentPage = page;

            displaystudent(currentPage);
        });

        paginationDiv.appendChild(pageButton);
    }

    const nextButton =
        document.createElement("button");

    nextButton.type = "button";

    nextButton.textContent = "Next";

    nextButton.classList.add("page-btn", "next-btn");

    nextButton.disabled =
        currentPage === totalPages;

    nextButton.addEventListener("click", () => {

        if (currentPage < totalPages) {
            currentPage++;
            displaystudent(currentPage);
        }
    });

    paginationDiv.appendChild(nextButton);

    document
        .querySelector(".student-section")
        .appendChild(paginationDiv);
}

function updatePdfButton() {
    const pdfButton =
        document.getElementById("pdfBtn");

    if (!pdfButton) {
        return;
    }

    if (student.length > 0) {
        pdfButton.style.display = "inline-flex";
    } else {
        pdfButton.style.display = "none";
    }
}

function printTable() {
    if (student.length === 0) {
        alert("No data available to print!");
        return;
    }

    const originalPage = currentPage;

    const tableBody = document
        .getElementById("studenttable")
        .getElementsByTagName("tbody")[0];

    tableBody.innerHTML = "";

    student.forEach((studentData) => {
        const row = tableBody.insertRow();

        row.insertCell(0).textContent =
            studentData.id;

        const imageCell = row.insertCell(1);

        const image = document.createElement("img");

        image.src = studentData.image;
        image.crossOrigin = "anonymous";
        image.alt = "Student Image";

        image.classList.add("student-image");

        imageCell.appendChild(image);

        row.insertCell(2).textContent =
            studentData.name;

        row.insertCell(3).textContent =
            studentData.age;

        row.insertCell(4).textContent =
            studentData.grade;

        row.insertCell(5);
    });

    const pagination =
        document.getElementById("pagination");

    if (pagination) {
        pagination.style.display = "none";
    }

    const actionCells =
        document.querySelectorAll(
            "#studenttable th:last-child, #studenttable td:last-child"
        );

    actionCells.forEach((cell) => {
        cell.style.display = "none";
    });

    const tableElement =
        document.getElementById("studenttable");

    const options = {

        margin: 0.5,

        filename: "Student_List.pdf",

        image: {
            type: "jpeg",
            quality: 0.98
        },

        html2canvas: {
            scale: 2,
            useCORS: true
        },

        jsPDF: {
            unit: "in",
            format: "letter",
            orientation: "portrait"
        }
    };


    html2pdf()
        .set(options)
        .from(tableElement)
        .save()
        .then(() => {

            actionCells.forEach((cell) => {
                cell.style.display = "";
            });


            if (pagination) {
                pagination.style.display = "";
            }

            displaystudent(originalPage);
        });
}

updatePdfButton();
displaystudent();
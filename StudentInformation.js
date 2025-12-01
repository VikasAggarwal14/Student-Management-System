let student = [];
        let currentPage = 1;
        const studentsPerPage = 5;
        let highlightedRow = null; // to track currently highlighted row

        function createstudent(id, image, name, age, grade) {
            return { id, image, name, age, grade };
        }

        function getRandomImage() {
            const randomNum = Math.floor(Math.random() * 10) + 1;
            return `https://picsum.photos/id/${randomNum * 10}/60/60`;
        }

        function addstudent() {
            let id = document.getElementById("studentId").value.trim();
            let name = document.getElementById("studentname").value.trim();
            let age = document.getElementById("studentage").value.trim();
            let grade = document.getElementById("studentgrade").value.trim();
            let error = document.getElementById("one");

            if (!id || !name || !age || !grade) {
                error.textContent = " - please enter all details !";
                return;
            } else {
                error.textContent = "";
            }

            // Check if student ID already exists (to prevent duplicates)
            const existing = student.find(s => s.id === id);
            if (existing) {
                alert("Student with this ID already exists!");
                return;
            }

            let image = getRandomImage();
            let newStudent = createstudent(id, image, name, age, grade);
            student.push(newStudent);
            clearform();
            document.getElementById("studentId").focus();
            document.getElementById("pdfBtn").style.display = "block";

            displaystudent(currentPage);
        }

        function clearform() {
            document.getElementById("studentId").value = "";
            document.getElementById("studentname").value = "";
            document.getElementById("studentage").value = "";
            document.getElementById("studentgrade").value = "";

            document.getElementById("studentId").readOnly = false;

            // Remove highlight when clearing
            if (highlightedRow) {
                highlightedRow.style.backgroundColor = "";
                highlightedRow = null;
            }
        }

        function updatestudent() {
            let id = document.getElementById("studentId").value;
            let name = document.getElementById("studentname").value;
            let age = document.getElementById("studentage").value;
            let grade = document.getElementById("studentgrade").value;

            for (let i = 0; i < student.length; i++) {
                if (student[i].id == id) {
                    student[i].name = name;
                    student[i].age = age;
                    student[i].grade = grade;
                    clearform();
                    displaystudent(currentPage);
                    return;
                }
            }
            alert("Student not found");
        }

        function deletestudent(id) {
            for (let i = 0; i < student.length; i++) {
                if (student[i].id == id) {
                    student.splice(i, 1);
                    displaystudent(currentPage);
                    if (student.length > 0) {
                        document.getElementById("pdfBtn").style.display = "block";
                    } else {
                        document.getElementById("pdfBtn").style.display = "none";
                    }
                    return;
                }
            }
        }

        // 🟡 EDIT STUDENT FUNCTION
        function editstudent(id, row) {
            // Remove previous highlight if any
            if (highlightedRow) {
                highlightedRow.style.backgroundColor = "";
            }

            // Highlight current row
            highlightedRow = row;
            highlightedRow.style.backgroundColor = "#d2f1fe";
           

            // Fill form with data
            const s = student.find(stu => stu.id == id);
            if (s) {
                document.getElementById("studentId").value = s.id;
                document.getElementById("studentname").value = s.name;
                document.getElementById("studentage").value = s.age;
                document.getElementById("studentgrade").value = s.grade;

                document.getElementById("studentId").readOnly = true;
            }
        }

        function displaystudent(page = 1) {
            let tablebody = document.getElementById("studenttable").getElementsByTagName("tbody")[0];
            tablebody.innerHTML = "";

            const startIndex = (page - 1) * studentsPerPage;
            const endIndex = startIndex + studentsPerPage;
            const paginatedStudents = student.slice(startIndex, endIndex);

            for (let i = 0; i < paginatedStudents.length; i++) {
                let row = tablebody.insertRow();
                row.insertCell(0).innerText = paginatedStudents[i].id;

                let imgCell = row.insertCell(1);
                let img = document.createElement("img");
                img.src = paginatedStudents[i].image;
                img.crossOrigin = "anonymous";
                img.alt = "Student Image";
                img.width = 50;
                img.height = 50;
                img.style.borderRadius = "50%";
                imgCell.appendChild(img);

                row.insertCell(2).innerText = paginatedStudents[i].name;
                row.insertCell(3).innerText = paginatedStudents[i].age;
                row.insertCell(4).innerText = paginatedStudents[i].grade;

                let action = row.insertCell(5);

                  //  Delete button
                let deletebutton = document.createElement("button");
                // deletebutton.innerHTML = <i class="fa-solid fa-trash"></i>;
                deletebutton.innerText = "Delete";
                deletebutton.style.marginRight = "10px";
                deletebutton.onclick = () => deletestudent(paginatedStudents[i].id);
                action.appendChild(deletebutton);

                //  Edit button
                let editbutton = document.createElement("button");
                editbutton.innerHTML = '<i class="fa-solid fa-pen-to-square"></i>';
                editbutton.id="edit";
                editbutton.style.marginRight = "8px";
                editbutton.onclick = () => editstudent(paginatedStudents[i].id, row);
                action.appendChild(editbutton);

             
            }

            createPaginationButtons();
        }

        function createPaginationButtons() {
            let oldButtons = document.getElementById("pagination");
            if (oldButtons) oldButtons.remove();

            const totalPages = Math.ceil(student.length / studentsPerPage);
            if (totalPages <= 1) return;

            const paginationDiv = document.createElement("div");
            paginationDiv.id = "pagination";
            paginationDiv.style.textAlign = "center";
            paginationDiv.style.margin = "20px";

            const prevBtn = document.createElement("button");
            prevBtn.textContent = "Prev";
            prevBtn.id="last";
            prevBtn.disabled = currentPage === 1;
            prevBtn.onclick = () => {
                if (currentPage > 1) {
                    currentPage--;
                    displaystudent(currentPage);
                }
            };
            paginationDiv.appendChild(prevBtn);

            const maxVisible = 5;
            let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
            let endPage = Math.min(totalPages, startPage + maxVisible - 1);

            if (endPage - startPage < maxVisible - 1) {
                startPage = Math.max(1, endPage - maxVisible + 1);
            }

            for (let i = startPage; i <= endPage; i++) {
                const btn = document.createElement("button");
                btn.id="number";
                btn.textContent = i;
                if (i === currentPage) {
                    btn.style.backgroundColor = "darkblue";
                    btn.style.color = "white";
                }
                btn.onclick = () => {
                    currentPage = i;
                    displaystudent(currentPage);
                };
                paginationDiv.appendChild(btn);
            }

            const nextBtn = document.createElement("button");
            nextBtn.textContent = "Next";
            nextBtn.id="btn";
            nextBtn.disabled = currentPage === totalPages;
            nextBtn.onclick = () => {
                if (currentPage < totalPages) {
                    currentPage++;
                    displaystudent(currentPage);
                }
            };
            paginationDiv.appendChild(nextBtn);

            document.body.appendChild(paginationDiv);
        }

        function printTable() {
            if (student.length == 0) {
                alert("No data available to print!");
                return;
            }

            const originalPage = currentPage;

            let tablebody = document.getElementById("studenttable").getElementsByTagName("tbody")[0];
            tablebody.innerHTML = "";

            for (let i = 0; i < student.length; i++) {
                let row = tablebody.insertRow();
                row.insertCell(0).innerText = student[i].id;

                let imgCell = row.insertCell(1);
                let img = document.createElement("img");
                img.src = student[i].image;
                img.crossOrigin = "anonymous";
                img.alt = "Student Image";
                img.width = 50;
                img.height = 50;
                img.style.borderRadius = "50%";
                imgCell.appendChild(img);

                row.insertCell(2).innerText = student[i].name;
                row.insertCell(3).innerText = student[i].age;
                row.insertCell(4).innerText = student[i].grade;

                let action = row.insertCell(5);
                let deletebutton = document.createElement("button");
                deletebutton.innerText = "Delete";
                deletebutton.onclick = () => deletestudent(student[i].id);
                action.appendChild(deletebutton);
            }

            const paginationDiv = document.getElementById("pagination");
            if (paginationDiv) paginationDiv.style.display = "none";

            const tableElement = document.getElementById("studenttable");
            const options = {
                margin: 0.5,
                filename: 'Student_List.pdf',
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true },
                jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
            };

            html2pdf().set(options).from(tableElement).save().then(() => {
                if (paginationDiv) paginationDiv.style.display = "block";
                displaystudent(originalPage);
            });
        }

        displaystudent();
    
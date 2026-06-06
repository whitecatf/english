const exerciseArea = document.getElementById('exercise-area');
const resultMessage = document.getElementById('result-message');
const checkButton = document.getElementById('check-button');
const resetButton = document.getElementById('reset-button');
const categoryButtons = document.querySelectorAll('[data-category]');
const newQuestionButton = document.getElementById('new-question-button');
const manageQuestionsButton = document.getElementById('manage-questions-button');
const modalOverlay = document.getElementById('modal-overlay');
const modalTitle = document.getElementById('modal-title');
const modalSubtitle = document.getElementById('modal-subtitle');
const modalBody = document.getElementById('modal-body');
const modalFooter = document.getElementById('modal-footer');
const modalClose = document.getElementById('modal-close');
const sidebar = document.getElementById('sidebar');
let activeCategoryKey = 'prepositions';
let modalMode = 'create';
let currentQuestion = null;

function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function createQuestionElement(question, index) {
  const label = `<label class="form-label"><strong>${index + 1}.</strong> ${question.prompt}</label>`;
  if (question.questionType === 'select') {
    const optionsHtml = question.options.map(option => `
      <option value="${option}">${option}</option>
    `).join('');
    return `
      <div class="mb-3 question-item">
        ${label}
        <div class="d-flex gap-2 align-items-start">
          <div class="answer-field-wrapper">
            <select class="form-select exercise-input" data-answer="${question.answer}" aria-label="Answer for question ${index + 1}">
              <option value="">Choose an answer</option>
              ${optionsHtml}
            </select>
          </div>
          <button type="button" class="btn btn-outline-secondary btn-sm check-answer-button">Check</button>
        </div>
      </div>
    `;
  }

  return `
    <div class="mb-3 question-item">
      ${label}
      <div class="d-flex gap-2 align-items-start">
        <div class="answer-field-wrapper">
          <input type="text" class="form-control exercise-input" data-answer="${question.answer}" aria-label="Answer for question ${index + 1}">
        </div>
        <button type="button" class="btn btn-outline-secondary btn-sm check-answer-button">Check</button>
      </div>
    </div>
  `;
}

async function fetchCategoryData(categoryKey) {
  const response = await fetch(`/api/questions?category=${encodeURIComponent(categoryKey)}`);
  if (!response.ok) {
    const errorText = await parseApiError(response);
    throw new Error(errorText || 'Failed to load questions.');
  }
  return response.json();
}

async function parseApiError(response) {
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      const body = await response.json();
      return body.error || JSON.stringify(body);
    } catch (err) {
      // fall through to text
    }
  }
  return response.text();
}

let activeCategoryData = null;

async function renderCategory(categoryKey) {
  activeCategoryKey = categoryKey;
  categoryButtons.forEach(button => {
    button.classList.toggle('active', button.dataset.category === categoryKey);
  });

  exerciseArea.innerHTML = `
    <div class="card">
      <div class="card-body">
        <h3 class="card-title mb-3">Loading...</h3>
        <p class="card-text mb-4">Please wait while we load the questions.</p>
      </div>
    </div>
  `;

  resultMessage.innerHTML = '';

  try {
    const category = await fetchCategoryData(categoryKey);
    activeCategoryData = category;
    let questionsHtml;

    if (categoryKey === 'phrasalVerbs') {
      const groupedQuestions = groupQuestionsBySubcategory(category.questions);

      questionsHtml = Object.entries(groupedQuestions).map(([section, questions]) => `
        <section class="mb-4">
          <h4 class="mb-3">${section}</h4>
          ${shuffleArray(questions).map(createQuestionElement).join('')}
        </section>
      `).join('');
    } else {
      questionsHtml = category.questions.map(createQuestionElement).join('');
    }

    exerciseArea.innerHTML = `
      <div class="card">
        <div class="card-body">
          <h3 class="card-title mb-3">${category.title}</h3>
          <form id="exercise-form">${questionsHtml}</form>
        </div>
      </div>
    `;
    setupQuestionCheckButtons();
  } catch (error) {
    exerciseArea.innerHTML = `
      <div class="alert alert-danger" role="alert">
        ${error.message}
      </div>
    `;
  }
}

function normalize(text) {
  return text.trim().toLowerCase();
}

function groupQuestionsBySubcategory(questions) {
  return questions.reduce((groups, question) => {
    const subcategory = question.subcategory || 'Other';
    if (!groups[subcategory]) {
      groups[subcategory] = [];
    }
    groups[subcategory].push(question);
    return groups;
  }, {});
}

function checkInputAnswer(input) {
  if (!input) return false;
  const expected = normalize(input.dataset.answer || '');
  const value = normalize(input.value || '');
  const isCorrect = value === expected;
  input.classList.toggle('is-valid', isCorrect);
  input.classList.toggle('is-invalid', !isCorrect);
  return isCorrect;
}

function setupQuestionCheckButtons() {
  document.querySelectorAll('.check-answer-button').forEach(button => {
    button.addEventListener('click', () => {
      const questionItem = button.closest('.question-item');
      const input = questionItem?.querySelector('.exercise-input');
      checkInputAnswer(input);
    });
  });
}

function checkAnswers() {
  const inputs = document.querySelectorAll('.exercise-input');
  let correctCount = 0;

  if (inputs.length === 0) {
    resultMessage.innerHTML = `
      <div class="alert alert-warning" role="alert">
        Please select a category and load the questions first.
      </div>
    `;
    return;
  }

  inputs.forEach(input => {
    const expected = normalize(input.dataset.answer);
    const value = normalize(input.value || '');
    const isCorrect = value === expected;
    input.classList.toggle('is-valid', isCorrect);
    input.classList.toggle('is-invalid', !isCorrect);
    if (isCorrect) correctCount += 1;
  });

  resultMessage.innerHTML = `
    <div class="alert alert-${correctCount === inputs.length ? 'success' : 'warning'}" role="alert">
      You got <strong>${correctCount}</strong> of <strong>${inputs.length}</strong> correct.
      ${correctCount === inputs.length ? 'Great job!' : 'Try again and focus on the hints.'}
    </div>
  `;
}

function resetExercises() {
  const inputs = document.querySelectorAll('.exercise-input');
  inputs.forEach(input => {
    input.value = '';
    input.classList.remove('is-valid', 'is-invalid');
  });
  resultMessage.innerHTML = '';
}

function openModal(mode, question = null) {
  modalMode = mode;
  currentQuestion = question;
  resultMessage.innerHTML = '';

  function createEditorFields(selectedType, optionsValue = '') {
    const phrasalVerbSubcategories = [
      'Communication and social interaction',
      'Relationships and people',
      'Emotions and reactions',
      'Change and progress',
      'Movement and travel',
      'Work, study and effort',
      'Daily routine and actions',
      'Learning and improvement',
      'Problems and solutions'
    ];
    
    const isPhrasalVerbs = activeCategoryKey === 'phrasalVerbs';
    const questionType = isPhrasalVerbs ? 'select' : selectedType;
    const showOptionsGroup = isPhrasalVerbs || selectedType === 'select';
    
    const subcategoryHtml = isPhrasalVerbs ? `
      <div class="mb-3">
        <label class="form-label" for="modal-subcategory">Subcategory</label>
        <select id="modal-subcategory" class="form-select">
          <option value="">Choose a subcategory</option>
          ${phrasalVerbSubcategories.map(sub => `
            <option value="${sub}" ${question && question.subcategory === sub ? 'selected' : ''}>${sub}</option>
          `).join('')}
        </select>
      </div>
    ` : '';

    const typeSelectHtml = isPhrasalVerbs ? `
      <div class="mb-3">
        <label class="form-label">Answer type</label>
        <div class="alert alert-info mb-0">Select option (automatically set for phrasal verbs)</div>
      </div>
    ` : `
      <div class="mb-3">
        <label class="form-label" for="modal-type">Answer type</label>
        <select id="modal-type" class="form-select">
          <option value="input" ${selectedType === 'input' ? 'selected' : ''}>Text input</option>
          <option value="select" ${selectedType === 'select' ? 'selected' : ''}>Select option</option>
        </select>
      </div>
    `;

    return `
      <div class="mb-3">
        <label class="form-label" for="modal-prompt">Question prompt</label>
        <textarea id="modal-prompt" class="form-control" rows="3" placeholder="Enter the question prompt">${question ? question.prompt : ''}</textarea>
      </div>
      ${typeSelectHtml}
      <div class="mb-3" id="modal-options-group" style="display:${showOptionsGroup ? 'block' : 'none'};">
        <label class="form-label" for="modal-options">Options (comma separated)</label>
        <input id="modal-options" class="form-control" type="text" value="${optionsValue}" placeholder="Enter options separated by commas">
      </div>
      <div class="mb-3">
        <label class="form-label" for="modal-answer">Correct answer</label>
        <input id="modal-answer" class="form-control" type="text" value="${question ? question.answer : ''}" placeholder="Enter the correct answer">
      </div>
      ${subcategoryHtml}
    `;
  }

  if (mode === 'create') {
    modalTitle.textContent = 'Create a new question';
    modalSubtitle.textContent = `Section: ${activeCategoryKey}`;
    modalBody.innerHTML = createEditorFields('input');
    modalFooter.innerHTML = `
      <button type="button" class="btn btn-secondary" id="modal-cancel">Cancel</button>
      <button type="button" class="btn btn-primary" id="modal-action">Create</button>
    `;
  } else if (mode === 'edit') {
    modalTitle.textContent = 'Edit question';
    modalSubtitle.textContent = `Section: ${activeCategoryKey}`;
    const optionsValue = question.options ? question.options.join(', ') : '';
    modalBody.innerHTML = createEditorFields(question.questionType || 'input', optionsValue);
    modalFooter.innerHTML = `
      <button type="button" class="btn btn-secondary" id="modal-cancel">Cancel</button>
      <button type="button" class="btn btn-primary" id="modal-action">Save</button>
    `;
  } else if (mode === 'delete') {
    modalTitle.textContent = 'Delete question';
    modalSubtitle.textContent = '';
    modalBody.innerHTML = `
      <p class="mb-3">Are you sure you want to delete this question?</p>
      <div class="border rounded p-3 bg-light">
        <div class="fw-semibold mb-2">${question.prompt}</div>
        <div class="text-muted small">Answer: ${question.answer}</div>
      </div>
    `;
    modalFooter.innerHTML = `
      <button type="button" class="btn btn-secondary" id="modal-cancel">Cancel</button>
      <button type="button" class="btn btn-danger" id="modal-action">Delete</button>
    `;
  } else if (mode === 'manage') {
    modalTitle.textContent = 'Manage questions';
    modalSubtitle.textContent = `Section: ${activeCategoryKey}`;

    if (!activeCategoryData || !activeCategoryData.questions.length) {
      modalBody.innerHTML = '<div class="alert alert-secondary">No questions in this section yet.</div>';
    } else {
      let manageContent = '';

      if (activeCategoryKey === 'phrasalVerbs') {
        // Group by subcategory for phrasal verbs
        const groupedQuestions = groupQuestionsBySubcategory(activeCategoryData.questions);
        manageContent = Object.entries(groupedQuestions)
          .map(([subcategory, questions]) => `
            <div class="mb-4">
              <h5 class="text-primary mb-3">${subcategory}</h5>
              <div class="list-group list-group-flush">
                ${questions.map((item, index) => `
                  <div class="list-group-item d-flex justify-content-between align-items-start py-3 px-3${index === 0 ? ' border-top' : ''}">
                    <div class="flex-grow-1">
                      <div class="fw-semibold mb-1">${item.prompt}</div>
                      <div class="text-muted small">Answer: ${item.answer}</div>
                    </div>
                    <div class="btn-group btn-group-sm ms-3" role="group">
                      <button type="button" class="btn btn-outline-primary manage-edit" data-id="${item.id}">Edit</button>
                      <button type="button" class="btn btn-outline-danger manage-delete" data-id="${item.id}">Delete</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('');
      } else {
        // Regular list for other categories
        manageContent = `
          <div class="list-group list-group-flush">
            ${activeCategoryData.questions.map((item, index) => `
              <div class="list-group-item d-flex justify-content-between align-items-start py-3 px-3${index === 0 ? ' border-top-0' : ''}">
                <div>
                  <div class="fw-semibold mb-1">${item.prompt}</div>
                  <div class="text-muted small">Answer: ${item.answer}</div>
                </div>
                <div class="btn-group btn-group-sm" role="group">
                  <button type="button" class="btn btn-outline-primary manage-edit" data-id="${item.id}">Edit</button>
                  <button type="button" class="btn btn-outline-danger manage-delete" data-id="${item.id}">Delete</button>
                </div>
              </div>
            `).join('')}
          </div>
        `;
      }

      modalBody.innerHTML = manageContent;
    }

    modalFooter.innerHTML = `
      <button type="button" class="btn btn-secondary" id="modal-cancel">Close</button>
    `;
  }

  modalOverlay.classList.remove('d-none');
  document.getElementById('modal-cancel').addEventListener('click', closeModal);

  if (mode === 'create' || mode === 'edit') {
    const typeSelect = document.getElementById('modal-type');
    const optionsGroup = document.getElementById('modal-options-group');
    if (typeSelect && optionsGroup) {
      typeSelect.addEventListener('change', () => {
        optionsGroup.style.display = typeSelect.value === 'select' ? 'block' : 'none';
      });
    }
  }

  if (modalMode === 'manage') {
    document.querySelectorAll('.manage-edit').forEach(button => {
      button.addEventListener('click', () => {
        const questionId = Number(button.dataset.id);
        const question = activeCategoryData.questions.find(item => item.id === questionId);
        openModal('edit', question);
      });
    });

    document.querySelectorAll('.manage-delete').forEach(button => {
      button.addEventListener('click', () => {
        const questionId = Number(button.dataset.id);
        const question = activeCategoryData.questions.find(item => item.id === questionId);
        openModal('delete', question);
      });
    });
  } else {
    document.getElementById('modal-action').addEventListener('click', () => {
      if (modalMode === 'delete') {
        confirmDeleteQuestion();
      } else {
        saveQuestionFromModal();
      }
    });
  }
}

function closeModal() {
  modalOverlay.classList.add('d-none');
  modalBody.innerHTML = '';
  modalFooter.innerHTML = '';
  currentQuestion = null;
}

async function refreshManageModal(successMessage) {
  await renderCategory(activeCategoryKey);
  openModal('manage');
  if (successMessage) {
    modalBody.insertAdjacentHTML('afterbegin', `<div class="alert alert-success">${successMessage}</div>`);
  }
}

async function saveQuestionFromModal() {
  const promptInput = document.getElementById('modal-prompt');
  const answerInput = document.getElementById('modal-answer');
  const typeSelect = document.getElementById('modal-type');
  const optionsInput = document.getElementById('modal-options');
  const subcategorySelect = document.getElementById('modal-subcategory');

  const prompt = promptInput.value.trim();
  const answer = answerInput.value.trim();
  const questionType = activeCategoryKey === 'phrasalVerbs' ? 'select' : (typeSelect ? typeSelect.value : 'input');
  const options = optionsInput ? optionsInput.value.split(',').map(option => option.trim()).filter(Boolean) : [];
  const subcategory = subcategorySelect ? subcategorySelect.value : null;

  if (!prompt || !answer) {
    modalBody.querySelector('.form-control')?.focus();
    return;
  }

  if (activeCategoryKey === 'phrasalVerbs' && !subcategory) {
    modalBody.insertAdjacentHTML('beforeend', `<div class="alert alert-danger mt-3">Please select a subcategory for this phrasal verb.</div>`);
    return;
  }

  if (questionType === 'select') {
    if (options.length < 2) {
      modalBody.insertAdjacentHTML('beforeend', `<div class="alert alert-danger mt-3">Select questions require at least two options.</div>`);
      return;
    }
    if (!options.includes(answer)) {
      modalBody.insertAdjacentHTML('beforeend', `<div class="alert alert-danger mt-3">The correct answer must match one of the select options.</div>`);
      return;
    }
  }

  try {
    const payload = { prompt, answer, questionType, options };
    if (activeCategoryKey === 'phrasalVerbs' && subcategory) {
      payload.subcategory = subcategory;
    }

    let response;

    if (modalMode === 'create') {
      payload.category = activeCategoryKey;
      response = await fetch('/api/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } else {
      response = await fetch(`/api/questions/${currentQuestion.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    }

    let json;
    let bodyText;
    try {
      json = await response.json();
    } catch (parseError) {
      bodyText = await response.text();
    }

    if (!response.ok) {
      throw new Error(json?.error || bodyText || 'Unable to save the question.');
    }

    if (modalMode === 'edit') {
      await refreshManageModal('Question updated successfully.');
      return;
    }

    closeModal();
    resultMessage.innerHTML = `<div class="alert alert-success">Question created successfully.</div>`;
    renderCategory(activeCategoryKey);
  } catch (error) {
    modalBody.insertAdjacentHTML('beforeend', `<div class="alert alert-danger mt-3">${error.message}</div>`);
  }
}

async function confirmDeleteQuestion() {
  try {
    const response = await fetch(`/api/questions/${currentQuestion.id}`, {
      method: 'DELETE'
    });
    let json;
    let bodyText;
    try {
      json = await response.json();
    } catch (parseError) {
      bodyText = await response.text();
    }
    if (!response.ok) {
      throw new Error(json?.error || bodyText || 'Unable to delete the question.');
    }

    await refreshManageModal('Question deleted successfully.');
  } catch (error) {
    modalBody.insertAdjacentHTML('beforeend', `<div class="alert alert-danger mt-3">${error.message}</div>`);
  }
}

function updateSidebarPosition() {
  const header = document.querySelector('header');
  if (!header || !sidebar) return;

  const headerHeight = header.getBoundingClientRect().height;
  sidebar.style.top = `${headerHeight}px`;
  sidebar.style.height = `calc(100vh - ${headerHeight}px)`;
}

categoryButtons.forEach(button => {
  button.addEventListener('click', () => renderCategory(button.dataset.category));
});

checkButton.addEventListener('click', checkAnswers);
resetButton.addEventListener('click', resetExercises);
newQuestionButton.addEventListener('click', () => openModal('create'));
manageQuestionsButton.addEventListener('click', () => openModal('manage'));
modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', event => {
  if (event.target === modalOverlay) {
    closeModal();
  }
});
window.addEventListener('resize', updateSidebarPosition);
updateSidebarPosition();
renderCategory(activeCategoryKey);

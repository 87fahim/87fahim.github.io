fetch('resume.json')
  .then(response => response.json())
  .then(data => {
    // Header Name (if needed, override h1 in header)
    // document.getElementById('name').textContent = data.name;

    // About Section
    document.getElementById('summary').textContent = data.summary;

    // Skills Section
    const skillsList = document.getElementById('skills-list');
    data.skills.forEach(skill => {
      const li = document.createElement('li');
      li.textContent = skill;
      skillsList.appendChild(li);
    });

    // Experience Section
    const expContainer = document.getElementById('experience-container');
    data.experiences.forEach(exp => {
      const div = document.createElement('div');
      div.classList.add('experience-item');

      const title = document.createElement('h3');
      title.textContent = `${exp.position} @ ${exp.company} (${exp.duration})`;
      div.appendChild(title);

      if (exp.responsibilities && exp.responsibilities.length > 0) {
        const ul = document.createElement('ul');
        exp.responsibilities.forEach(resp => {
          const li = document.createElement('li');
          li.textContent = resp;
          ul.appendChild(li);
        });
        div.appendChild(ul);
      }

      if (exp.environment) {
        const env = document.createElement('p');
        env.innerHTML = `<strong>Environment:</strong> ${exp.environment}`;
        div.appendChild(env);
      }

      expContainer.appendChild(div);
    });

    // Education Section
    const eduContainer = document.getElementById('education-container');
    data.education.forEach(edu => {
      const div = document.createElement('div');
      div.classList.add('education-item');

      const title = document.createElement('h3');
      if (edu.program) {
        title.textContent = `${edu.institution} - ${edu.program}`;
      } else if (edu.certificate) {
        title.textContent = `${edu.institution} - ${edu.certificate}`;
      } else {
        title.textContent = edu.institution;
      }
      div.appendChild(title);

      if (edu.duration) {
        const duration = document.createElement('p');
        duration.innerHTML = `<strong>Duration:</strong> ${edu.duration}`;
        div.appendChild(duration);
      }
      if (edu.note) {
        const note = document.createElement('p');
        note.innerHTML = `<strong>Note:</strong> ${edu.note}`;
        div.appendChild(note);
      }
      if (edu.date && !edu.duration) {
        const date = document.createElement('p');
        date.innerHTML = `<strong>Date:</strong> ${edu.date}`;
        div.appendChild(date);
      }

      eduContainer.appendChild(div);
    });

    // Add 'visible' class to content sections
    const contentSections = document.querySelectorAll('.content-section');
    contentSections.forEach(section => {
      section.classList.add('visible');
    });
  })
  .catch(error => {
    console.error('Error fetching resume data:', error);
  });

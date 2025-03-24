document.addEventListener("DOMContentLoaded", function() {
  fetch('./data.json')
    .then(response => response.json())
    .then(data => {
      // Set personal information
      document.getElementById('name').textContent = data.personalInfo.name;
      document.getElementById('contact').textContent = `${data.personalInfo.email} | ${data.personalInfo.phone} | ${data.personalInfo.city}, ${data.personalInfo.state} | ${data.personalInfo.citizenship}`;
      document.getElementById('summary').textContent = data.summary;

      // Populate skills
      const skillsList = document.getElementById('skills-list');
      data.skills.forEach(skill => {
        const li = document.createElement('li');
        li.textContent = skill;
        skillsList.appendChild(li);
      });

      // Populate work experience
      const experienceList = document.getElementById('experience-list');
      data.workExperience.forEach(exp => {
        const expDiv = document.createElement('div');
        expDiv.classList.add('experience-item');
        const header = document.createElement('h3');
        header.textContent = `${exp.position} at ${exp.company} (${exp.duration})`;
        expDiv.appendChild(header);

        if(exp.responsibilities) {
          const ul = document.createElement('ul');
          exp.responsibilities.forEach(resp => {
            const li = document.createElement('li');
            li.textContent = resp;
            ul.appendChild(li);
          });
          expDiv.appendChild(ul);
        } else if(exp.details) {
          const p = document.createElement('p');
          p.textContent = exp.details;
          expDiv.appendChild(p);
        }
        experienceList.appendChild(expDiv);
      });

      // Populate education
      const educationList = document.getElementById('education-list');
      data.education.forEach(edu => {
        const eduDiv = document.createElement('div');
        eduDiv.classList.add('education-item');
        const header = document.createElement('h3');
        header.textContent = edu.institution;
        eduDiv.appendChild(header);
        if(edu.degree) {
          const pDegree = document.createElement('p');
          pDegree.textContent = edu.degree;
          eduDiv.appendChild(pDegree);
        }
        if(edu.certificate) {
          const pCert = document.createElement('p');
          pCert.textContent = edu.certificate;
          eduDiv.appendChild(pCert);
        }
        if(edu.graduation) {
          const pGrad = document.createElement('p');
          pGrad.textContent = `Expected Graduation: ${edu.graduation}`;
          eduDiv.appendChild(pGrad);
        }
        if(edu.date) {
          const pDate = document.createElement('p');
          pDate.textContent = edu.date;
          eduDiv.appendChild(pDate);
        }
        educationList.appendChild(eduDiv);
      });

      // Set up download buttons
      document.getElementById('download-doc').addEventListener('click', function() {
        window.location.href = data.downloadLinks.doc;
      });
      document.getElementById('download-pdf').addEventListener('click', function() {
        window.location.href = data.downloadLinks.pdf;
      });
    })
    .catch(error => console.error('Error loading JSON data:', error));
});

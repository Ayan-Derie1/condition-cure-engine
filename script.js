document.addEventListener('DOMContentLoaded', function () {
  // Navigation links
  const navLinks = document.querySelectorAll('.nav-links a, .feature-card button, .quick-links a');

  navLinks.forEach(link => {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      const pageId = this.getAttribute('data-page');
      if (pageId) switchPage(pageId);
    });
  });

  // Symptom checker
  const assessBtn = document.getElementById('assessBtn');
  if (assessBtn) {
    assessBtn.addEventListener('click', function () {
      const ageValue = document.getElementById('ageInput').value;
      const duration = document.getElementById('durationInput').value;
      const selectedSymptoms = Array.from(document.querySelectorAll('input[type="checkbox"]:checked'))
        .map(cb => cb.value);

      const age = parseInt(ageValue, 10);

      if (!ageValue || Number.isNaN(age) || age < 1 || age > 120 || !duration || selectedSymptoms.length === 0) {
        showResult("⚠️ Please enter a valid age between 1 and 120, select how long you have been sick, and select at least one symptom.");
        return;
      }

      const assessment = assessSymptoms(age, duration, selectedSymptoms);
      showResult(assessment);
    });
  }

  // Chat button
  const chatBtn = document.querySelector('.chat-btn');
  if (chatBtn) {
    chatBtn.addEventListener('click', function () {
      alert("Chat feature coming soon! For now, please email: K2332363@kingston.ac.uk");
    });
  }

  // Download summary button
  document.getElementById("downloadBtn")?.addEventListener("click", function () {
    const text = document.getElementById("resultText").textContent;
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "symptom-summary.txt";
    a.click();

    URL.revokeObjectURL(url);
  });

  createVideoModal();

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') closeVideoModal();
  });

  if (document.getElementById('conditions')) {
    setTimeout(initConditionsPage, 200);
  }
});

// ============ PAGE SWITCHING ============
function switchPage(pageId) {
  document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));

  const targetPage = document.getElementById(pageId);
  if (targetPage) targetPage.classList.add('active');

  document.querySelectorAll('.nav-links a, .quick-links a').forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('data-page') === pageId) link.classList.add('active');
  });

  closeVideoModal();

  if (pageId === 'videos') setTimeout(initVideoCards, 100);
  if (pageId === 'conditions') setTimeout(initConditionsPage, 100);

  window.scrollTo(0, 0);
}

// ============ SYMPTOM ASSESSMENT ============
function assessSymptoms(age, duration, symptoms) {
  const mildSymptoms = [
    "Headache",
    "Mild fever",
    "Cough",
    "Sore throat",
    "Runny nose",
    "Fatigue",
    "Nausea"
  ];

  const moderateSymptoms = [
    "Dizziness",
    "Vomiting",
    "Diarrhoea",
    "Abdominal pain",
    "Persistent fever",
    "Worsening headache"
  ];

  const urgentSymptoms = [
    "Chest pain",
    "Shortness of breath",
    "Coughing up blood",
    "Seizure",
    "Severe sudden abdominal pain"
  ];

  const selectedMild = symptoms.filter(s => mildSymptoms.includes(s));
  const selectedModerate = symptoms.filter(s => moderateSymptoms.includes(s));
  const selectedUrgent = symptoms.filter(s => urgentSymptoms.includes(s));

  let explanation = "";
  let triage = "";
  let advice = "";

  if (age <= 2 && selectedUrgent.length > 0) {
    alert("🚨 EMERGENCY: A very young child has dangerous symptoms.\n\nCall 999 immediately.");
    return "🚨 EMERGENCY – CALL 999 IMMEDIATELY\n\nA child under 2 has reported dangerous symptoms. Immediate medical attention is required.";
  }

  if (age < 10 && selectedUrgent.length > 0) {
    explanation = "This recommendation was given because a child under 10 has reported urgent symptoms, and children can deteriorate quickly.";
    triage = "🚨 EMERGENCY – CALL 999";
    advice = "Seek emergency care immediately.";
  }
  else if (age < 10 && selectedModerate.length > 0) {
    explanation = "This recommendation was given because moderate symptoms in a child should be reviewed promptly for safety.";
    triage = "⚠️ URGENT – CONTACT GP / NHS 111";
    advice = "Contact NHS 111 or your GP.";
  }
  else if (selectedUrgent.length > 0) {
    explanation = "This recommendation was given because one or more urgent symptoms were selected and these may indicate a serious condition.";
    triage = "🚨 EMERGENCY – CALL 999";
    advice = "Seek immediate care.";
  }
  else if (selectedModerate.length > 0) {
    explanation = "This recommendation was given because your symptoms may require medical review, even though they are not currently classed as an emergency.";
    triage = "⚠️ GP / NHS 111 ADVISED";
    advice = "Contact your GP.";
  }
  else if (selectedMild.length > 0) {
    explanation = "This recommendation was given because your symptoms appear mild and are often managed with self-care and monitoring.";
    triage = "✅ SELF-CARE";
    advice = "Rest and monitor symptoms.";
  }
  else {
    explanation = "This recommendation was given because the system could not confidently determine a single severity level from the symptoms selected.";
    triage = "⚠️ SEEK ADVICE";
    advice = "Contact NHS 111.";
  }

  // Duration rule
  if ((duration === "More than 1 week" || duration === "More than 2 weeks") && selectedUrgent.length === 0) {
    explanation = "This recommendation was given because symptoms lasting longer than expected may need further assessment by a healthcare professional.";
    triage = "⚠️ GP / NHS 111 ADVISED";
    advice = "Symptoms lasting over a week should be checked.";
  }

  // ===== EXPLAINABLE AI SECTION =====
  let reasoning = "Clinical reasoning:\n\n";
  let explanationText = "";

  if (symptoms.includes("Mild fever") && symptoms.includes("Cough")) {
    explanationText += "Since you reported a fever and a cough, we are considering possible respiratory infections. ";
  }

  if (symptoms.includes("Shortness of breath")) {
    explanationText += "The questions about your breathing help us rule out more serious conditions such as pneumonia or severe respiratory illness. ";
  }

  if (symptoms.includes("Chest pain")) {
    explanationText += "Chest pain is treated as a serious symptom because it may indicate conditions affecting the heart or lungs. ";
  }

  if (selectedModerate.length > 0) {
    explanationText += "Your symptoms suggest that a medical review may be needed to ensure there are no complications. ";
  }

  if (selectedMild.length > 0 && selectedModerate.length === 0 && selectedUrgent.length === 0) {
    explanationText += "Your symptoms appear to be mild and are commonly associated with self-limiting conditions. ";
  }

  if (duration === "More than 1 week" || duration === "More than 2 weeks") {
    explanationText += "Because your symptoms have lasted longer than expected, further medical advice is recommended. ";
  }

  if (explanationText === "") {
    explanationText = "Based on your symptoms, we assessed their severity using clinical safety rules to determine the safest level of care.";
  }

  reasoning += explanationText;

  // ===== OUTPUT =====
  let result = "SYMPTOM ASSESSMENT SUMMARY\n\n";
  result += "Age: " + age + "\n";
  result += "How long have you been sick: " + duration + "\n\n";

  result += "Selected symptoms:\n";
  symptoms.forEach(s => result += "• " + s + "\n");

  result += "\n" + reasoning + "\n\n";
  result += "Why this recommendation was given:\n" + explanation + "\n\n";
  result += "Recommendation:\n" + triage + "\n\n";
  result += "Advice:\n" + advice + "\n";

  return result;
}

function showResult(text) {
  const resultContainer = document.getElementById('resultContainer');
  const resultText = document.getElementById('resultText');

  resultText.textContent = text;
  resultContainer.style.display = 'block';
  resultContainer.scrollIntoView({ behavior: 'smooth' });
}

// ============ NHS CONDITION LINKS ============
function showConditionDetails(condition) {
  const nhsLinks = {
    "cold": "https://www.nhs.uk/conditions/common-cold/",
    "flu": "https://www.nhs.uk/conditions/flu/",
    "allergies": "https://www.nhs.uk/conditions/allergies/",
    "hayfever": "https://www.nhs.uk/conditions/hay-fever/",
    "asthma": "https://www.nhs.uk/conditions/asthma/",
    "eczema": "https://www.nhs.uk/conditions/atopic-eczema/",
    "gastroenteritis": "https://www.nhs.uk/conditions/diarrhoea-and-vomiting/",
    "migraine": "https://www.nhs.uk/conditions/migraine/",
    "sore-throat": "https://www.nhs.uk/conditions/sore-throat/"
  };

  const link = nhsLinks[condition];

  if (link) {
    window.open(link, "_blank");
  } else {
    window.open(`https://www.nhs.uk/search/?q=${encodeURIComponent(condition)}`, "_blank");
  }
}

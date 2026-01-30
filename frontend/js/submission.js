// Get Form
const form = document.getElementById("complaintForm");

// Form Submit Event
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  // Get the submit button and disable it
  const submitBtn = form.querySelector('button[type="submit"]');
  const originalBtnText = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';

  // Get Values
  const description = document.getElementById("description").value;
  const category = document.getElementById("category").value;
  const incidentDate = document.getElementById("incidentDate").value;
  const location = document.getElementById("location").value;
  const platform = document.getElementById("platform")?.value || "";
  const accusedInfo = document.getElementById("accusedInfo")?.value || "";

  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const phone = document.getElementById("phone").value;
  const consent = document.getElementById("consent").checked;

  // Validate consent
  if (!consent) {
    alert("Please confirm that the information provided is true.");
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalBtnText;
    return;
  }

  // Get files from uploadedFiles array if available, otherwise from file input
  const fileInput = document.getElementById("file");
  const files = typeof uploadedFiles !== 'undefined' && uploadedFiles.length > 0
    ? uploadedFiles
    : fileInput.files;

  // Create FormData (For File Upload)
  const formData = new FormData();

  formData.append("description", description);
  formData.append("category", category);
  formData.append("incidentDate", incidentDate);
  formData.append("incidentLocation", location);
  formData.append("platform", platform);
  formData.append("accusedInfo", accusedInfo);

  formData.append("name", name);
  formData.append("email", email);
  formData.append("phone", phone);

  // Determine if anonymous
  const isAnonymous = !name && !email && !phone;
  formData.append("isAnonymous", isAnonymous);

  // Multiple Files Upload
  if (files && files.length > 0) {
    for (let i = 0; i < files.length; i++) {
      formData.append("files", files[i]);
    }
  }

  try {
    const response = await fetch("http://localhost:3000/api/complaints", {
      method: "POST",
      body: formData
    });

    const result = await response.json();

    if (result.success) {
      // Show success modal with tracking ID
      const trackingIdElement = document.getElementById("trackingId");
      const successModal = document.getElementById("successModal");

      if (trackingIdElement && successModal) {
        trackingIdElement.textContent = result.data.complaintId;
        successModal.classList.add("active");
      } else {
        alert("✅ Complaint Submitted Successfully!\nYour Tracking ID: " + result.data.complaintId + "\n\nPlease save this ID to track your complaint status.");
      }

      form.reset();

      // Reset uploaded files array
      if (typeof uploadedFiles !== 'undefined') {
        uploadedFiles.length = 0;
        updateFileList && updateFileList();
      }

      // Reset to step 1
      if (typeof currentStep !== 'undefined') {
        currentStep = 1;
        updateSteps && updateSteps();
      }

    } else {
      // Show error message from server
      const errorMessage = result.errors
        ? result.errors.join('\n')
        : result.message || "Submission failed. Please try again.";
      alert("❌ Submission Failed\n\n" + errorMessage);
    }

  } catch (error) {
    console.error("Submission error:", error);
    alert("⚠ Server Error\n\nUnable to connect to the server. Please check:\n1. Backend server is running on port 3000\n2. Your internet connection is stable\n\nTry again later or contact support.");
  } finally {
    // Re-enable submit button
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalBtnText;
  }
});

// Close modal when clicking outside
document.addEventListener('click', (e) => {
  const successModal = document.getElementById('successModal');
  if (e.target === successModal) {
    successModal.classList.remove('active');
  }
});

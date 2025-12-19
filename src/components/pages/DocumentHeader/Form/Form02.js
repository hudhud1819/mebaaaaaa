import React, { useState } from 'react';
import DocumentHeader from '../../DocumentHeader/DocumentHeader'; 
import FormFooter from '../../DocumentHeader/FormFooter';
import './Form2.css'; 

const Form02 = ({ onBack, user }) => {
  const [formState, setFormState] = useState({
    assignmentDate: '',
    documentRows: [
      { title: '', number: '' }, 
      { title: '', number: '' }, 
      { title: '', number: '' }
    ],
    requesterName: user?.name || '',
    requesterSignature: '',
    requesterDate: new Date().toISOString().split('T')[0]
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // Handle input changes for document rows
  const handleRowChange = (index, field, value) => {
    const updatedRows = [...formState.documentRows];
    updatedRows[index][field] = value;
    setFormState({ ...formState, documentRows: updatedRows });
  };

  // Handle input changes for regular fields
  const handleChange = (field, value) => {
    setFormState(prev => ({ ...prev, [field]: value }));
  };

  // Validate the form
  const validateForm = () => {
    const newErrors = {};
    
    // Check assignment date
    if (!formState.assignmentDate.trim()) {
      newErrors.assignmentDate = 'Assignment date is required';
    }
    
    // Check requester name
    if (!formState.requesterName.trim()) {
      newErrors.requesterName = 'Requester name is required';
    }
    
    // Check date
    if (!formState.requesterDate) {
      newErrors.requesterDate = 'Date is required';
    }
    
    // Check if at least one document is filled
    const hasDocuments = formState.documentRows.some(row => 
      row.title.trim() !== '' || row.number.trim() !== ''
    );
    
    if (!hasDocuments) {
      newErrors.documents = 'At least one document is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit form to backend
  const handleSubmit = async () => {
    // Validate before submitting
    if (!validateForm()) {
      alert('Please fix the errors in the form');
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare the data for backend
      const formData = {
        assignmentDate: formState.assignmentDate,
        documents: formState.documentRows
          .filter(row => row.title.trim() !== '' || row.number.trim() !== '')
          .map((row, index) => ({
            ...row,
            id: index + 1
          })),
        requesterDetails: {
          name: formState.requesterName,
          signature: formState.requesterSignature,
          date: formState.requesterDate
        }
      };

      // Create the request payload
      const requestPayload = {
        formId: 'form-02',
        formData: formData,
        submittedBy: user?.id || 'anonymous',
        submitterName: formState.requesterName,
        submitterEmail: user?.email || '',
        department: user?.department || 'General',
        status: 'pending',
        priority: 'medium',
        formType: 'approval',
        formName: 'Document Approval Request Form',
        formNumber: 'OF/DG/002'
      };

      // Send to backend
      const response = await fetch('http://localhost:5001/api/requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestPayload),
      });

      const result = await response.json();

      if (result.success) {
        alert(`Form submitted successfully!\n\nSubmission ID: ${result.data?._id || 'N/A'}`);
        onBack(); // Go back after successful submission
      } else {
        alert(`Submission failed: ${result.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Submission error:', error);
      alert(`Error: ${error.message}\n\nPlease check if backend is running.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Add a new document row
  const addRow = () => {
    if (formState.documentRows.length < 10) {
      setFormState(prev => ({
        ...prev,
        documentRows: [...prev.documentRows, { title: '', number: '' }]
      }));
    }
  };

  // Remove a document row
  const removeRow = (index) => {
    if (formState.documentRows.length > 1) {
      const updatedRows = formState.documentRows.filter((_, i) => i !== index);
      setFormState({ ...formState, documentRows: updatedRows });
    }
  };

  return (
    <div className="f02-wrapper">
      {/* Header */}
      <DocumentHeader 
        docTitle="DOCUMENT APPROVAL REQUEST FORM" 
        docNo="OF/DG/002" 
        issueNo="1" 
        pageInfo="Page 1 of 1"
      />

      {/* Error Messages */}
      {(errors.documents || errors.assignmentDate || errors.requesterName) && (
        <div className="f02-error-alert">
          {errors.documents && <div className="f02-error-item">⚠️ {errors.documents}</div>}
          {errors.assignmentDate && <div className="f02-error-item">⚠️ {errors.assignmentDate}</div>}
          {errors.requesterName && <div className="f02-error-item">⚠️ {errors.requesterName}</div>}
        </div>
      )}

      {/* Form Body */}
      <div className="f02-ghost-body">
        <div className="f02-section-header">
          PART 1: TO BE COMPLETED BY THE REQUESTER
        </div>

        <div className="f02-intro-text">
          In accordance with the previous assignment dated 
          <input 
            type="text" 
            className={`f02-inline-line-input ${errors.assignmentDate ? 'error' : ''}`}
            placeholder="e.g., 15/01/2024" 
            value={formState.assignmentDate}
            onChange={(e) => handleChange('assignmentDate', e.target.value)}
            disabled={isSubmitting}
          />, 
          I am submitting the following documents for your approval.
          {errors.assignmentDate && <span className="f02-field-error">{errors.assignmentDate}</span>}
        </div>

        {/* Document Table */}
        <div className="f02-table-container">
          <table className="f02-table">
            <thead>
              <tr>
                <th style={{ width: '65%' }}>Document Title</th>
                <th>Document Number</th>
                <th style={{ width: '50px' }}></th>
              </tr>
            </thead>
            <tbody>
              {formState.documentRows.map((row, index) => (
                <tr key={index}>
                  <td>
                    <input 
                      className={`f02-invisible-input ${errors.documents && !row.title.trim() && !row.number.trim() ? 'error' : ''}`}
                      value={row.title} 
                      onChange={(e) => handleRowChange(index, 'title', e.target.value)}
                      disabled={isSubmitting}
                      placeholder={`Document title ${index + 1}`}
                    />
                  </td>
                  <td>
                    <input 
                      className={`f02-invisible-input ${errors.documents && !row.title.trim() && !row.number.trim() ? 'error' : ''}`}
                      value={row.number} 
                      onChange={(e) => handleRowChange(index, 'number', e.target.value)}
                      disabled={isSubmitting}
                      placeholder="DOC-001"
                    />
                  </td>
                  <td>
                    {formState.documentRows.length > 1 && (
                      <button 
                        type="button"
                        className="f02-remove-btn"
                        onClick={() => removeRow(index)}
                        disabled={isSubmitting}
                        title="Remove row"
                      >
                        ✕
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {formState.documentRows.length < 10 && (
            <button 
              type="button"
              className="f02-add-btn"
              onClick={addRow}
              disabled={isSubmitting}
            >
              + Add Another Document
            </button>
          )}
        </div>

        {/* Signature Block */}
        <div className="f02-signature-row">
          <div className="f02-sig-cell">
            <label>Name:</label>
            <input 
              className={`f02-invisible-input ${errors.requesterName ? 'error' : ''}`}
              value={formState.requesterName}
              onChange={(e) => handleChange('requesterName', e.target.value)}
              disabled={isSubmitting}
            />
            {errors.requesterName && <div className="f02-field-error">{errors.requesterName}</div>}
          </div>
          <div className="f02-sig-cell">
            <label>Signature:</label>
            <input 
              className="f02-invisible-input"
              value={formState.requesterSignature}
              onChange={(e) => handleChange('requesterSignature', e.target.value)}
              disabled={isSubmitting}
              placeholder="Your signature"
            />
          </div>
          <div className="f02-sig-cell" style={{ borderRight: 'none' }}>
            <label>Date:</label>
            <input 
              type="date" 
              className={`f02-invisible-input ${errors.requesterDate ? 'error' : ''}`}
              value={formState.requesterDate}
              onChange={(e) => handleChange('requesterDate', e.target.value)}
              disabled={isSubmitting}
            />
            {errors.requesterDate && <div className="f02-field-error">{errors.requesterDate}</div>}
          </div>
        </div>
      </div>

      {/* Footer with Submit Button */}
      <div className="f02-footer-container">
       
        
        {/* Use FormFooter with onSubmit prop */}
        <FormFooter 
          onCancel={onBack} 
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          submitLabel={isSubmitting ? "Submitting..." : "Submit Form"}
        />
      </div>
    </div>
  );
};

export default Form02;
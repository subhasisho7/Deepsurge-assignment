import React, { useState, useEffect } from 'react';

// Reusable component for the student list table with Tailwind classes
const StudentTable = ({ students, onDelete, onEdit }) => {
  if (students.length === 0) {
    return <p className="text-gray-500 text-center mt-4">No students to display.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow-md">
        <thead>
          <tr className="bg-gray-100 border-b border-gray-200 text-gray-600 uppercase text-sm leading-normal">
            <th className="py-3 px-6 text-left">Name</th>
            <th className="py-3 px-6 text-left">Email</th>
            <th className="py-3 px-6 text-left">Age</th>
            <th className="py-3 px-6 text-left">Course</th>
            <th className="py-3 px-6 text-center">Actions</th>
          </tr>
        </thead>
        <tbody className="text-gray-600 text-sm font-light">
          {students.map((student) => (
            <tr key={student.id} className="border-b border-gray-200 hover:bg-gray-50">
              <td className="py-3 px-6 text-left whitespace-nowrap">{student.name}</td>
              <td className="py-3 px-6 text-left">{student.email}</td>
              <td className="py-3 px-6 text-left">{student.age}</td>
              <td className="py-3 px-6 text-left">{student.course}</td>
              <td className="py-3 px-6 text-center">
                <div className="flex item-center justify-center space-x-2">
                  <button
                    onClick={() => onEdit(student)}
                    className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-1 px-3 rounded text-xs transition duration-300"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(student.id)}
                    className="bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-3 rounded text-xs transition duration-300"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Main StudentManagement component with Tailwind classes
const StudentManagement = () => {
  // State for the array of students, initialized from localStorage
  const [students, setStudents] = useState(() => {
    try {
      const storedStudents = localStorage.getItem('students');
      return storedStudents ? JSON.parse(storedStudents) : [];
    } catch (error) {
      console.error("Failed to parse students from localStorage:", error);
      return [];
    }
  });

  // State for the form fields
  const [form, setForm] = useState({
    id: null,
    name: '',
    email: '',
    age: '',
    course: ''
  });

  // State for validation errors
  const [errors, setErrors] = useState({});

  // Effect to save students to localStorage whenever the students state changes
  useEffect(() => {
    try {
      localStorage.setItem('students', JSON.stringify(students));
    } catch (error) {
      console.error("Failed to save students to localStorage:", error);
    }
  }, [students]);

  // Handle form field changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  // Validate the form inputs
  const validateForm = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (!form.email.trim()) newErrors.email = 'Email is required';
    if (!form.age || isNaN(form.age) || form.age <= 0) newErrors.age = 'Age must be a positive number';
    if (!form.course.trim()) newErrors.course = 'Course is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      if (form.id) {
        // Edit existing student
        setStudents(students.map(student => (student.id === form.id ? form : student)));
      } else {
        // Add new student
        const newStudent = { ...form, id: Date.now() };
        setStudents([...students, newStudent]);
      }
      // Reset form fields
      setForm({ id: null, name: '', email: '', age: '', course: '' });
    }
  };

  // Delete a student from the list
  const handleDelete = (id) => {
    setStudents(students.filter(student => student.id !== id));
  };

  // Populate the form with student data for editing
  const handleEdit = (studentToEdit) => {
    setForm(studentToEdit);
  };

  return (
    <div className="container mx-auto p-4 md:p-8 bg-gray-100 min-h-screen font-sans">
      <h1 className="text-3xl md:text-4xl font-bold text-center text-gray-800 mb-6">Student Management System</h1>
      <div className="bg-white p-6 rounded-lg shadow-xl mb-8 max-w-lg mx-auto">
        <h2 className="text-2xl font-semibold mb-4 text-gray-700">{form.id ? 'Edit Student' : 'Add New Student'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
            {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
            {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Age</label>
            <input
              type="number"
              name="age"
              value={form.age}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
            {errors.age && <p className="mt-1 text-sm text-red-500">{errors.age}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Course</label>
            <input
              type="text"
              name="course"
              value={form.course}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
            {errors.course && <p className="mt-1 text-sm text-red-500">{errors.course}</p>}
          </div>
          <div className="flex justify-end space-x-3">
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-300"
            >
              {form.id ? 'Update Student' : 'Add Student'}
            </button>
            {form.id && (
              <button
                type="button"
                onClick={() => setForm({ id: null, name: '', email: '', age: '', course: '' })}
                className="px-4 py-2 bg-gray-300 text-gray-700 font-semibold rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition duration-300"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow-xl max-w-4xl mx-auto">
        <h2 className="text-2xl font-semibold mb-4 text-gray-700">Student List</h2>
        <StudentTable students={students} onDelete={handleDelete} onEdit={handleEdit} />
      </div>
    </div>
  );
};

export default StudentManagement;
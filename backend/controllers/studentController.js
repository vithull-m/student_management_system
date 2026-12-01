const mongoose = require('mongoose');
const Student = require('../models/Student');
const User = require('../models/User');

// Helper function to validate student fields using simple if/else checks
function validateStudentData(data) {
  const name = data.name ? String(data.name).trim() : '';
  const rollNumber = data.rollNumber ? String(data.rollNumber).trim() : '';
  const email = data.email ? String(data.email).trim() : '';
  const department = data.department ? String(data.department).trim() : '';
  const phone = data.phone ? String(data.phone).trim() : '';
  const yearNumber = Number(data.year);

  if (!name) {
    return { error: 'Student name is required' };
  }
  if (!rollNumber) {
    return { error: 'Roll number is required' };
  }
  if (!email) {
    return { error: 'Email is required' };
  }

  // Basic email format check
  const emailPattern = /^\S+@\S+\.\S+$/;
  if (!emailPattern.test(email)) {
    return { error: 'Please enter a valid email address' };
  }

  if (!department) {
    return { error: 'Department is required' };
  }
  if (!data.year || Number.isNaN(yearNumber) || yearNumber < 1 || yearNumber > 6) {
    return { error: 'Year must be a number between 1 and 6' };
  }
  if (!phone) {
    return { error: 'Phone number is required' };
  }

  // Basic 10-digit phone number check
  const phonePattern = /^\d{10}$/;
  if (!phonePattern.test(phone)) {
    return { error: 'Phone number must be exactly 10 digits' };
  }

  return {
    error: null,
    cleanData: {
      name: name,
      rollNumber: rollNumber,
      email: email.toLowerCase(),
      department: department,
      year: yearNumber,
      phone: phone,
    },
  };
}

// GET /api/students - Get all students (or search by name / roll number)
async function getAllStudents(req, res) {
  try {
    const searchText = req.query.search ? String(req.query.search).trim() : '';
    let filter = {};

    if (searchText !== '') {
      const searchRegex = new RegExp(searchText, 'i');
      filter = {
        $or: [{ name: searchRegex }, { rollNumber: searchRegex }],
      };
    }

    const students = await Student.find(filter).sort({ createdAt: -1 });
    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch students', error: error.message });
  }
}

// GET /api/students/:id - Get a single student by MongoDB _id
async function getStudentById(req, res) {
  try {
    const id = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid student ID format' });
    }

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const hasAccount = Boolean(await User.exists({ student: student._id }));
    res.status(200).json({ ...student.toObject(), hasAccount });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch student details', error: error.message });
  }
}

// GET /api/students/me - Get the authenticated student's own record
async function getOwnStudent(req, res) {
  try {
    if (!req.user.student) {
      return res.status(404).json({ message: 'No student record is linked to this account.' });
    }

    const student = await Student.findById(req.user.student);
    if (!student) {
      return res.status(404).json({ message: 'The student record linked to this account was not found.' });
    }

    res.status(200).json(student);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch your student record', error: error.message });
  }
}

// POST /api/students - Add a new student
async function createStudent(req, res) {
  try {
    const validation = validateStudentData(req.body);
    if (validation.error) {
      return res.status(400).json({ message: validation.error });
    }

    // Check if roll number is already taken
    const existingStudent = await Student.findOne({ rollNumber: validation.cleanData.rollNumber });
    if (existingStudent) {
      return res.status(400).json({ message: 'A student with this roll number already exists' });
    }

    const newStudent = new Student(validation.cleanData);
    const savedStudent = await newStudent.save();

    res.status(201).json({
      message: 'Student added successfully',
      student: savedStudent,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add student', error: error.message });
  }
}

// PUT /api/students/:id - Update an existing student
async function updateStudent(req, res) {
  try {
    const id = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid student ID format' });
    }

    const validation = validateStudentData(req.body);
    if (validation.error) {
      return res.status(400).json({ message: validation.error });
    }

    // Check if another student already has this roll number
    const duplicateStudent = await Student.findOne({
      rollNumber: validation.cleanData.rollNumber,
      _id: { $ne: id },
    });

    if (duplicateStudent) {
      return res.status(400).json({ message: 'Another student already uses this roll number' });
    }

    const linkedUser = await User.findOne({ student: id });
    if (linkedUser) {
      const emailInUse = await User.findOne({
        email: validation.cleanData.email,
        _id: { $ne: linkedUser._id },
      });
      if (emailInUse) {
        return res.status(400).json({ message: 'Another login account already uses this email address.' });
      }
    }

    const updatedStudent = await Student.findByIdAndUpdate(id, validation.cleanData, {
      new: true,
      runValidators: true,
    });

    if (!updatedStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (linkedUser) {
      linkedUser.email = updatedStudent.email;
      await linkedUser.save();
    }

    res.status(200).json({
      message: 'Student updated successfully',
      student: updatedStudent,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update student', error: error.message });
  }
}

// DELETE /api/students/:id - Delete a student
async function deleteStudent(req, res) {
  try {
    const id = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid student ID format' });
    }

    const deletedStudent = await Student.findByIdAndDelete(id);

    if (!deletedStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }

    await User.deleteOne({ student: id });
    res.status(200).json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete student', error: error.message });
  }
}

module.exports = {
  getAllStudents,
  getStudentById,
  getOwnStudent,
  createStudent,
  updateStudent,
  deleteStudent,
};

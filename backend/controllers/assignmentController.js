const Assignment = require("../models/Assignment");
const Submission = require("../models/Submission");
const cloudinary = require("../config/cloudinary");
const fs = require("fs");
const path = require("path");

exports.createAssignment = async (req, res) => {
  try {
    if(req.user.role !== 'teacher'){
      return  res.status(403).json({ msg: "Only teachers can create assignments" });
    }
    const assignment = new Assignment({
      teacher:req.user._id,
      title: req.body.title,
      description: req.body.description,
      dueDate: req.body.dueDate,
      createdBy: req.user._id   // <<< FIXED
    });

    await assignment.save();
    res.json(assignment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "error" });
  }
};

exports.getAssignments = async (req, res) => {
  try {
    // Allow filtering by teacherId via query (students/admins can pass ?teacherId=...)
    const filter = {};
    if (req.query.teacherId) {
      filter.teacher = req.query.teacherId;
    } else if (req.user && req.user.role === 'teacher') {
      // If no teacherId provided and requester is a teacher, return only their assignments
      filter.teacher = req.user._id;
    }

    const assignments = await Assignment.find(filter).sort({ createdAt: -1 });
    res.json(assignments);
  } catch (err) {
    res.status(500).json({ msg: "error" });
  }
};

exports.submitAssignment = async (req, res) => {
  if (!req.file) return res.status(400).json({ msg: "No file uploaded" });

  const localPath = req.file.path;
  const useCloudinary = !!(process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_SECRET);

  if (useCloudinary) {
    try {
      // Upload to Cloudinary (auto-detect resource type)
      const uploadResult = await cloudinary.uploader.upload(localPath, {
        resource_type: "auto",
        folder: "assignments"
      });

      const submission = new Submission({
        assignment: req.body.assignmentId,
        student: req.user.id,
        fileUrl: uploadResult.secure_url
      });

      await submission.save();
      res.json({ msg: "Submitted successfully!", url: uploadResult.secure_url });

      // Cleanup local file after successful upload
      try {
        if (localPath && fs.existsSync(localPath)) {
          await fs.promises.unlink(localPath);
        }
      } catch (cleanupErr) {
        console.error("Error cleaning up local file:", cleanupErr);
      }
    } catch (err) {
      console.error("Submission upload error:", err);
      // If Cloudinary upload fails, fall back to saving local filename so submission isn't lost
      try {
        const submission = new Submission({
          assignment: req.body.assignmentId,
          student: req.user.id,
          fileUrl: req.file.filename
        });
        await submission.save();
        console.warn('Cloudinary upload failed; saved local file reference instead.');
        return res.json({ msg: 'Submitted locally (cloud upload failed).', local: true });
      } catch (dbErr) {
        console.error('Failed to save submission after cloud upload error:', dbErr);
        return res.status(500).json({ msg: 'error uploading file and saving submission' });
      }
    }
  } else {
    // No Cloudinary credentials — store local filename and serve via /uploads
    console.warn('Cloudinary credentials not found. Saving local file reference in Submission.fileUrl');
    try {
      const submission = new Submission({
        assignment: req.body.assignmentId,
        student: req.user.id,
        fileUrl: req.file.filename
      });
      await submission.save();
      return res.json({ msg: 'Submitted successfully (stored locally).', local: true });
    } catch (err) {
      console.error('Error saving local submission:', err);
      return res.status(500).json({ msg: 'error saving submission' });
    }
  }
};
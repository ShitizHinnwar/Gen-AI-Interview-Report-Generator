const express = require("express")
const authMiddleware = require("../middlewares/auth.middleware")
const interviewController = require("../controllers/interview.controller")
const interviewRouter = express.Router();
const upload = require("../middlewares/file.middleware")

/**
 * @route POST /api/interview
 * @description generate interview report  on the basis of user { selfdescription, resume, job description }
 * @access Private
 */
interviewRouter.post('/', authMiddleware.authUser, upload.single("resume"), interviewController.generateInterviewReportController)

/**
 * @route GET /api/interview
 * @description get all recent interview reports for the current user
 * @access Private
 */
interviewRouter.get('/', authMiddleware.authUser, interviewController.getAllInterviewReportsController)

/**
 * @route GET /api/interview/:interviewId
 * @description Get a specific interview report by ID
 * @access Private
 */
interviewRouter.get('/:interviewId', authMiddleware.authUser, interviewController.getInterviewReportController)

/**
 * @route GET /api/interview/report/:interviewId
 * @description get interview report by interviewId
 * @access Private
 */
interviewRouter.get('/report/:interviewId', authMiddleware.authUser, interviewController.getInterviewReportByIdController)


module.exports = interviewRouter
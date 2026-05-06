const interviewReportModel = require("../models/interviewReport.model");

class InterviewRepository {
    async createReport(reportData) {
        return await interviewReportModel.create(reportData);
    }

    async findReportById(interviewId) {
        return await interviewReportModel.findById(interviewId);
    }

    async findReportByIdAndUserId(interviewId, userId) {
        return await interviewReportModel.findOne({ _id: interviewId, user: userId });
    }

    async findAllReportsByUserId(userId) {
        return await interviewReportModel.find({ user: userId })
            .sort({ createdAt: -1 })
            .select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan");
    }
}

module.exports = new InterviewRepository();
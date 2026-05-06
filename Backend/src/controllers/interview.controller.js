const pdfParse = require("pdf-parse");
const generateInterviewReport = require("../services/ai.service");
const interviewRepository = require("../repositories/interview.repository");

async function generateInterviewReportController(req, res) {
    try {
        const resumeContent = await (new pdfParse.PDFParse(Uint8Array.from(req.file.buffer))).getText();
        const {selfDescription, jobDescription} = req.body;

        const interviewReportByAi = await generateInterviewReport({
            resume: resumeContent.text,
            selfDescription,
            jobDescription
        });

        const title = jobDescription?.split("\n")[0] || "Unknown Role";

        const reportData = {
            user: req.user.id,
            title,
            resume: resumeContent.text,
            selfDescription,
            jobDescription,
            ...interviewReportByAi
        };

        const interviewReport = await interviewRepository.createReport(reportData);

        res.status(201).json({
            message: "Interview report generated successfully",
            interviewReport
        });
    } catch (error) {
        console.error("Error generating report:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

async function getInterviewReportController(req, res) {
    try {
        const {interviewId} = req.params;

        const interviewReport = await interviewRepository.findReportById(interviewId);

        if (!interviewReport) {
            return res.status(404).json({message: "Interview report not found"});
        }

        if (interviewReport.user.toString() !== req.user.id) {
            return res.status(403).json({message: "Unauthorized to access this report"});
        }

        res.status(200).json({
            message: "Interview report fetched successfully",
            interviewReport
        });
    } catch (error) {
        console.error("Error fetching interview report:", error);
        res.status(500).json({message: "Internal server error"});
    }
}

async function getInterviewReportByIdController(req, res) {
    try {
        const {interviewId} = req.params;

        const interviewReport = await interviewRepository.findReportByIdAndUserId(interviewId, req.user.id);
        if (!interviewReport) {
            return res.status(404).json({message: "Interview report not found"});
        }

        res.status(200).json({
            message: "Interview report fetched successfully",
            interviewReport
        });
    } catch (error) {
        console.error("Error fetching interview report by ID:", error);
        res.status(500).json({message: "Internal server error"});
    }
}

async function getAllInterviewReportsController(req, res){
    try {
        const interviewReports = await interviewRepository.findAllReportsByUserId(req.user.id);

        res.status(200).json({
            message: "Interview reports fetched successfully.",
            interviewReports
        });
    } catch (error) {
        console.error("Error fetching all interview reports:", error);
        res.status(500).json({message: "Internal server error"});
    }
}

module.exports = {
    generateInterviewReportController, 
    getInterviewReportController, 
    getInterviewReportByIdController, 
    getAllInterviewReportsController 
};
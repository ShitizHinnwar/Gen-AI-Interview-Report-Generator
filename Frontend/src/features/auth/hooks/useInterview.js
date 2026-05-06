import {getInterviewReportById, generateInterviewReport, getAllInterviewReports} from '../services/interview.api.js'
import { useContext} from "react";
import { InterviewContext} from "../../interview/interview.context..jsx";

export const useInterview = () => {

    const context = useContext(InterviewContext)

    if(!context){
        throw new Error("useInterview must be used within a InterviewProvider")
    }

    const {loading, setLoading, report, setReport, reports, setReports} = context

    const generateReport = async ({jobDescription, selfDescription, resumeFile }) => {
        setLoading(true);
        try{
            const response = await generateInterviewReport({ jobDescription, selfDescription, resumeFile })
            setReport(response.interviewReport)
        }catch(error){
            console.log(error)
        }finally {
            setLoading(false);
        }
    }

    const getReportById = async ({ interviewId }) => {
        setLoading(true)
        try{
            const response = await getInterviewReportById(interviewId)
            setReport(response.interviewReport)
        }catch(err){
            console.log(err)
        }finally{
            setLoading(false)
        }
    }

    const getAllReports = async () => {
        setLoading(true)
        try{
            const response = await getAllInterviewReports()
            setReports(response.interviewReports)
        }catch(err){
            console.log(err)
        }finally{
            setLoading(false);
        }
    }

    return { loading, report, reports, generateReport, getReportById, getAllReports }

}
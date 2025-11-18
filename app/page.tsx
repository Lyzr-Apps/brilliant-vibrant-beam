'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import SupportForm from '@/components/SupportForm'
import ConfirmationPage from '@/components/ConfirmationPage'
import SupportDashboard from '@/components/SupportDashboard'

export default function HomePage() {
  const router = useRouter()
  const [currentPage, setCurrentPage] = useState<'form' | 'confirmation' | 'dashboard'>('form')
  const [submissionData, setSubmissionData] = useState<any>(null)

  // Check if viewing dashboard
  useEffect(() => {
    const path = window.location.pathname
    if (path === '/dashboard') {
      setCurrentPage('dashboard')
    }
  }, [])

  const handleFormSubmit = (data: any) => {
    setSubmissionData(data)
    setCurrentPage('confirmation')
  }

  const handleBackToForm = () => {
    setCurrentPage('form')
    setSubmissionData(null)
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      {currentPage === 'form' && <SupportForm onSubmit={handleFormSubmit} />}
      {currentPage === 'confirmation' && submissionData && (
        <ConfirmationPage data={submissionData} onBack={handleBackToForm} />
      )}
      {currentPage === 'dashboard' && <SupportDashboard />}
    </main>
  )
}

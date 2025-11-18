'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle2, Copy, Clock, Zap } from 'lucide-react'
import { useState } from 'react'

interface ConfirmationPageProps {
  data: any
  onBack: () => void
}

export default function ConfirmationPage({ data, onBack }: ConfirmationPageProps) {
  const [copied, setCopied] = useState(false)

  const handleCopyId = () => {
    navigator.clipboard.writeText(data.id)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-700'
      case 'medium':
        return 'bg-yellow-100 text-yellow-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getIssueTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      technical: 'Technical Support',
      billing: 'Billing Issue',
      general: 'General Inquiry',
      feature: 'Feature Request',
      other: 'Other',
    }
    return labels[type] || type
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Success Banner */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Request Received</h1>
          <p className="text-gray-600">Thank you for contacting us. We've received your support request and are analyzing it.</p>
        </div>

        {/* Reference Number Card */}
        <Card className="mb-6 shadow-lg border-0">
          <CardHeader className="bg-blue-50 border-b">
            <CardTitle className="text-lg text-gray-900">Your Reference Number</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 bg-gray-50 p-4 rounded-lg">
              <span className="text-2xl font-mono font-bold text-gray-900">{data.id}</span>
              <Button
                onClick={handleCopyId}
                variant="outline"
                size="sm"
                className="ml-auto text-gray-700"
              >
                <Copy className="w-4 h-4 mr-2" />
                {copied ? 'Copied!' : 'Copy'}
              </Button>
            </div>
            <p className="text-sm text-gray-600 mt-3">Save this number to track your request status</p>
          </CardContent>
        </Card>

        {/* Submission Summary */}
        <Card className="mb-6 shadow-lg border-0">
          <CardHeader className="bg-blue-50 border-b">
            <CardTitle className="text-lg text-gray-900">Submission Details</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Name</p>
                  <p className="text-gray-900">{data.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Email</p>
                  <p className="text-gray-900">{data.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Issue Type</p>
                  <p className="text-gray-900">{getIssueTypeLabel(data.issueType)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Priority</p>
                  <Badge className={`${getPriorityColor(data.priority)} border-0 capitalize`}>
                    {data.priority}
                  </Badge>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-600 font-semibold mb-2">Your Description</p>
                <div className="bg-gray-50 p-3 rounded-lg text-gray-700 text-sm whitespace-pre-wrap">
                  {data.description}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI Response Card */}
        <Card className="mb-6 shadow-lg border-0 border-l-4 border-l-green-500">
          <CardHeader className="bg-green-50 border-b">
            <CardTitle className="text-lg text-gray-900">Immediate Response</CardTitle>
            <p className="text-sm text-gray-600 mt-2">Analysis powered by AI</p>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="bg-green-50 p-4 rounded-lg text-gray-800 text-sm whitespace-pre-wrap">
              {typeof data.agentResponse === 'string'
                ? data.agentResponse
                : JSON.stringify(data.agentResponse, null, 2)}
            </div>
          </CardContent>
        </Card>

        {/* Next Steps Timeline */}
        <Card className="mb-6 shadow-lg border-0">
          <CardHeader className="bg-blue-50 border-b">
            <CardTitle className="text-lg text-gray-900">What Happens Next</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                    1
                  </div>
                  <div className="w-1 h-12 bg-gray-200 my-2"></div>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Response Received</p>
                  <p className="text-sm text-gray-600">Your submission has been acknowledged</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                    2
                  </div>
                  <div className="w-1 h-12 bg-gray-200 my-2"></div>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">AI Analysis</p>
                  <p className="text-sm text-gray-600">Submitted for review by our support team</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                    3
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Resolution</p>
                  <p className="text-sm text-gray-600">We'll contact you with a solution</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* SLA Information */}
        <Card className="mb-8 shadow-lg border-0 bg-gradient-to-r from-blue-50 to-green-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <Clock className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
              <div>
                <p className="font-semibold text-gray-900 mb-1">Estimated Response Time</p>
                <p className="text-sm text-gray-700">
                  <strong>Low Priority:</strong> 24-48 hours | <strong>Medium Priority:</strong> 4-8 hours | <strong>High Priority:</strong> 1-2 hours
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <Button
            onClick={onBack}
            variant="outline"
            className="flex-1 text-gray-700 border-gray-300"
          >
            Submit Another Request
          </Button>
          <Button
            onClick={() => window.location.href = '/dashboard'}
            className="flex-1 bg-gradient-to-r from-blue-500 to-green-500 hover:from-blue-600 hover:to-green-600 text-white"
          >
            <Zap className="w-4 h-4 mr-2" />
            View Dashboard
          </Button>
        </div>

        {/* Email Confirmation */}
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg text-center">
          <p className="text-sm text-gray-700">
            A confirmation email has been sent to <strong>{data.email}</strong>
          </p>
        </div>
      </div>
    </div>
  )
}

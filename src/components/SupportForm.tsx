'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'

interface SupportFormProps {
  onSubmit: (data: any) => void
}

export default function SupportForm({ onSubmit }: SupportFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    issueType: '',
    priority: 'medium',
    description: '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [charCount, setCharCount] = useState(0)
  const [savedStatus, setSavedStatus] = useState(false)

  // Load draft from localStorage on mount
  useEffect(() => {
    const savedDraft = localStorage.getItem('supportFormDraft')
    if (savedDraft) {
      try {
        const parsed = JSON.parse(savedDraft)
        setFormData(parsed)
        setCharCount(parsed.description?.length || 0)
      } catch (e) {
        console.error('Failed to load draft:', e)
      }
    }
  }, [])

  // Auto-save draft every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (Object.values(formData).some(v => v)) {
        localStorage.setItem('supportFormDraft', JSON.stringify(formData))
        setSavedStatus(true)
        setTimeout(() => setSavedStatus(false), 2000)
      }
    }, 30000)
    return () => clearInterval(interval)
  }, [formData])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) newErrors.name = 'Name is required'
    if (!formData.email.trim()) newErrors.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email format'
    if (!formData.issueType) newErrors.issueType = 'Issue type is required'
    if (formData.description.trim().length < 20) newErrors.description = 'Description must be at least 20 characters'
    if (formData.description.length > 500) newErrors.description = 'Description must not exceed 500 characters'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setLoading(true)

    try {
      // Call Form Response Coordinator agent
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Process this customer support form submission:
Name: ${formData.name}
Email: ${formData.email}
Issue Type: ${formData.issueType}
Priority: ${formData.priority}
Description: ${formData.description}

Please analyze this submission, categorize the issue, assess urgency and sentiment, and provide an appropriate response.`,
          agent_id: 'Form Response Coordinator', // Replace with actual agent ID
        }),
      })

      const result = await response.json()

      if (result.success) {
        // Store submission with agent response
        const submission = {
          id: Date.now().toString(),
          timestamp: new Date().toISOString(),
          ...formData,
          agentResponse: result.response,
          rawResponse: result.raw_response,
          status: 'pending',
          escalationRecommended: false,
        }

        // Save to submissions storage (localStorage for demo)
        const submissions = JSON.parse(localStorage.getItem('submissions') || '[]')
        submissions.unshift(submission)
        localStorage.setItem('submissions', JSON.stringify(submissions))

        // Clear draft
        localStorage.removeItem('supportFormDraft')

        // Pass to parent
        onSubmit(submission)
      } else {
        setErrors({ submit: result.error || 'Failed to process form' })
      }
    } catch (error) {
      console.error('Form submission error:', error)
      setErrors({ submit: 'An error occurred. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value
    setFormData(prev => ({ ...prev, description: value }))
    setCharCount(value.length)
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Customer Support Request</h1>
          <p className="text-gray-600">We're here to help. Fill out the form below and we'll get back to you shortly.</p>
        </div>

        {/* Form Card */}
        <Card className="shadow-lg border-0">
          <CardHeader className="bg-gradient-to-r from-blue-500 to-green-500 text-white rounded-t-lg">
            <CardTitle>Submit Your Request</CardTitle>
            <CardDescription className="text-blue-50">
              All fields marked with * are required
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name Field */}
              <div className="space-y-2">
                <Label htmlFor="name" className="text-gray-700 font-semibold">
                  Full Name *
                </Label>
                <Input
                  id="name"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className={`${errors.name ? 'border-red-500' : ''}`}
                />
                {errors.name && <p className="text-red-500 text-sm flex items-center gap-1"><AlertCircle className="w-4 h-4" />{errors.name}</p>}
              </div>

              {/* Email Field */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-700 font-semibold">
                  Email Address *
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className={`${errors.email ? 'border-red-500' : ''}`}
                />
                {errors.email && <p className="text-red-500 text-sm flex items-center gap-1"><AlertCircle className="w-4 h-4" />{errors.email}</p>}
              </div>

              {/* Issue Type Dropdown */}
              <div className="space-y-2">
                <Label htmlFor="issueType" className="text-gray-700 font-semibold">
                  Issue Type *
                </Label>
                <Select value={formData.issueType} onValueChange={value => setFormData(prev => ({ ...prev, issueType: value }))}>
                  <SelectTrigger id="issueType" className={`${errors.issueType ? 'border-red-500' : ''}`}>
                    <SelectValue placeholder="Select issue type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="technical">Technical Support</SelectItem>
                    <SelectItem value="billing">Billing Issue</SelectItem>
                    <SelectItem value="general">General Inquiry</SelectItem>
                    <SelectItem value="feature">Feature Request</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {errors.issueType && <p className="text-red-500 text-sm flex items-center gap-1"><AlertCircle className="w-4 h-4" />{errors.issueType}</p>}
              </div>

              {/* Priority Radio Group */}
              <div className="space-y-3">
                <Label className="text-gray-700 font-semibold">Priority Level</Label>
                <RadioGroup value={formData.priority} onValueChange={value => setFormData(prev => ({ ...prev, priority: value }))}>
                  <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <RadioGroupItem value="low" id="low" />
                    <Label htmlFor="low" className="cursor-pointer text-gray-700">Low - General inquiry</Label>
                  </div>
                  <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <RadioGroupItem value="medium" id="medium" />
                    <Label htmlFor="medium" className="cursor-pointer text-gray-700">Medium - Moderate impact</Label>
                  </div>
                  <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <RadioGroupItem value="high" id="high" />
                    <Label htmlFor="high" className="cursor-pointer text-gray-700">High - Critical issue</Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Description Textarea */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-gray-700 font-semibold">
                  Description *
                </Label>
                <Textarea
                  id="description"
                  placeholder="Please describe your issue in detail..."
                  value={formData.description}
                  onChange={handleDescriptionChange}
                  rows={6}
                  className={`resize-none ${errors.description ? 'border-red-500' : ''}`}
                />
                <div className="flex justify-between items-start">
                  <div>
                    {errors.description && <p className="text-red-500 text-sm flex items-center gap-1"><AlertCircle className="w-4 h-4" />{errors.description}</p>}
                  </div>
                  <p className={`text-sm ${charCount < 20 || charCount > 500 ? 'text-red-500' : 'text-gray-500'}`}>
                    {charCount}/500
                  </p>
                </div>
              </div>

              {/* Submit Error */}
              {errors.submit && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  {errors.submit}
                </div>
              )}

              {/* Auto-save Status */}
              {savedStatus && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Draft saved automatically
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={loading || !formData.name || !formData.email || !formData.issueType || charCount < 20}
                className="w-full bg-gradient-to-r from-blue-500 to-green-500 hover:from-blue-600 hover:to-green-600 text-white font-semibold py-2 h-auto"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Submit Request'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Footer Help */}
        <div className="mt-8 text-center text-gray-600 text-sm">
          <p>Response time: Usually within 2-4 hours during business hours</p>
        </div>
      </div>
    </div>
  )
}

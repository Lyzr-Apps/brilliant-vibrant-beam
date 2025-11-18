'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Search,
  ChevronDown,
  AlertTriangle,
  Loader2,
} from 'lucide-react'

interface Submission {
  id: string
  timestamp: string
  name: string
  email: string
  issueType: string
  priority: string
  description: string
  agentResponse: string
  status: 'pending' | 'resolved' | 'escalated'
  escalationRecommended: boolean
  escalationNotes?: string
  assignedAgent?: string
}

export default function SupportDashboard() {
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [filteredSubmissions, setFilteredSubmissions] = useState<Submission[]>([])
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [escalationLoading, setEscalationLoading] = useState(false)
  const [escalationNotes, setEscalationNotes] = useState('')
  const [assignedAgent, setAssignedAgent] = useState('')

  // Load submissions from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('submissions')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setSubmissions(parsed)
      } catch (e) {
        console.error('Failed to load submissions:', e)
      }
    }
  }, [])

  // Filter submissions
  useEffect(() => {
    let filtered = submissions

    if (statusFilter !== 'all') {
      filtered = filtered.filter(s => s.status === statusFilter)
    }

    if (priorityFilter !== 'all') {
      filtered = filtered.filter(s => s.priority === priorityFilter)
    }

    if (searchTerm) {
      filtered = filtered.filter(s =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.id.includes(searchTerm)
      )
    }

    setFilteredSubmissions(filtered)
  }, [submissions, statusFilter, priorityFilter, searchTerm])

  const handleMarkResolved = (id: string) => {
    setSubmissions(prev =>
      prev.map(s => (s.id === id ? { ...s, status: 'resolved' as const } : s))
    )
    setSelectedSubmission(null)
    setExpandedId(null)
  }

  const handleEscalate = async (id: string) => {
    setEscalationLoading(true)

    try {
      // Call Support Escalation Agent
      const submission = submissions.find(s => s.id === id)
      if (!submission) return

      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Create support ticket for escalation:
Customer: ${submission.name} (${submission.email})
Issue Type: ${submission.issueType}
Priority: ${submission.priority}
Description: ${submission.description}
AI Response: ${submission.agentResponse}
Support Notes: ${escalationNotes}
Assigned To: ${assignedAgent}

Please create a support ticket and notify the assigned agent.`,
          agent_id: 'Support Escalation Agent', // Replace with actual agent ID
        }),
      })

      const result = await response.json()

      if (result.success) {
        // Update submission status
        setSubmissions(prev =>
          prev.map(s =>
            s.id === id
              ? {
                  ...s,
                  status: 'escalated' as const,
                  escalationNotes,
                  assignedAgent,
                }
              : s
          )
        )

        // Clear form
        setEscalationNotes('')
        setAssignedAgent('')
        setSelectedSubmission(null)
        setExpandedId(null)
      }
    } catch (error) {
      console.error('Escalation error:', error)
    } finally {
      setEscalationLoading(false)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-700 border-0'
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 border-0'
      case 'low':
        return 'bg-gray-100 text-gray-700 border-0'
      default:
        return 'bg-gray-100 text-gray-700 border-0'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved':
        return <CheckCircle2 className="w-4 h-4 text-green-600" />
      case 'escalated':
        return <AlertTriangle className="w-4 h-4 text-orange-600" />
      default:
        return <Clock className="w-4 h-4 text-blue-600" />
    }
  }

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'resolved':
        return 'bg-green-50'
      case 'escalated':
        return 'bg-orange-50'
      default:
        return 'bg-blue-50'
    }
  }

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getIssueTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      technical: 'Technical',
      billing: 'Billing',
      general: 'General',
      feature: 'Feature',
      other: 'Other',
    }
    return labels[type] || type
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Support Dashboard</h1>
          <p className="text-gray-600">
            Review and manage customer support requests ({filteredSubmissions.length} total)
          </p>
        </div>

        {/* Filters Section */}
        <Card className="mb-6 shadow-lg border-0">
          <CardHeader className="bg-gradient-to-r from-blue-500 to-green-500 text-white rounded-t-lg">
            <CardTitle>Filters & Search</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Search */}
              <div>
                <Label className="text-sm text-gray-700 mb-2 block">Search by Name, Email, or ID</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Status Filter */}
              <div>
                <Label className="text-sm text-gray-700 mb-2 block">Status</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="escalated">Escalated</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Priority Filter */}
              <div>
                <Label className="text-sm text-gray-700 mb-2 block">Priority</Label>
                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Stats */}
              <div className="flex items-end">
                <div className="w-full">
                  <p className="text-sm text-gray-600 mb-1">Total Submissions</p>
                  <p className="text-2xl font-bold text-gray-900">{filteredSubmissions.length}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submissions Table */}
        <Card className="shadow-lg border-0">
          <CardHeader className="bg-gray-50 border-b">
            <CardTitle className="text-lg">Recent Submissions</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {filteredSubmissions.length === 0 ? (
              <div className="py-12 text-center">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No submissions found matching your filters</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b border-gray-200">
                      <TableHead className="text-gray-700 font-semibold">Date</TableHead>
                      <TableHead className="text-gray-700 font-semibold">Customer</TableHead>
                      <TableHead className="text-gray-700 font-semibold">Issue Type</TableHead>
                      <TableHead className="text-gray-700 font-semibold">Priority</TableHead>
                      <TableHead className="text-gray-700 font-semibold">Status</TableHead>
                      <TableHead className="text-gray-700 font-semibold">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSubmissions.map(submission => (
                      <TableRow
                        key={submission.id}
                        className={`border-b border-gray-200 hover:${getStatusBg(submission.status)} cursor-pointer transition-colors`}
                        onClick={() =>
                          setExpandedId(expandedId === submission.id ? null : submission.id)
                        }
                      >
                        <TableCell className="text-gray-700 text-sm">
                          {formatDate(submission.timestamp)}
                        </TableCell>
                        <TableCell className="text-gray-900 font-medium">
                          <div>
                            <p>{submission.name}</p>
                            <p className="text-xs text-gray-500">{submission.email}</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-gray-700 text-sm">
                          {getIssueTypeLabel(submission.issueType)}
                        </TableCell>
                        <TableCell>
                          <Badge className={`${getPriorityColor(submission.priority)} capitalize`}>
                            {submission.priority}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(submission.status)}
                            <span className="text-sm text-gray-700 capitalize">{submission.status}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={e => {
                              e.stopPropagation()
                              setSelectedSubmission(submission)
                            }}
                          >
                            <ChevronDown className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Detail Panel - Modal Dialog */}
        {selectedSubmission && (
          <Dialog open={!!selectedSubmission} onOpenChange={() => setSelectedSubmission(null)}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Submission Details</DialogTitle>
                <DialogDescription>
                  Reference: {selectedSubmission.id}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6 py-4">
                {/* Customer Information */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Customer Information</h3>
                  <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600 font-semibold">Name</p>
                        <p className="text-gray-900">{selectedSubmission.name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 font-semibold">Email</p>
                        <p className="text-gray-900">{selectedSubmission.email}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600 font-semibold">Issue Type</p>
                        <p className="text-gray-900">{getIssueTypeLabel(selectedSubmission.issueType)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 font-semibold">Priority</p>
                        <Badge className={`${getPriorityColor(selectedSubmission.priority)} capitalize w-fit`}>
                          {selectedSubmission.priority}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Issue Description</h3>
                  <div className="bg-gray-50 p-4 rounded-lg text-gray-700 text-sm whitespace-pre-wrap">
                    {selectedSubmission.description}
                  </div>
                </div>

                {/* AI Response */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">AI Analysis & Response</h3>
                  <div className="bg-green-50 p-4 rounded-lg text-gray-800 text-sm whitespace-pre-wrap border-l-4 border-l-green-500">
                    {typeof selectedSubmission.agentResponse === 'string'
                      ? selectedSubmission.agentResponse
                      : JSON.stringify(selectedSubmission.agentResponse, null, 2)}
                  </div>
                </div>

                {/* Status */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Current Status</h3>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(selectedSubmission.status)}
                    <span className="text-gray-700 capitalize">{selectedSubmission.status}</span>
                  </div>
                </div>

                {/* Escalation Form - Only show if not yet escalated */}
                {selectedSubmission.status !== 'escalated' && selectedSubmission.status !== 'resolved' && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Escalate to Team</h3>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="assignedAgent" className="text-sm text-gray-700 mb-2 block">
                          Assign To Agent
                        </Label>
                        <Select value={assignedAgent} onValueChange={setAssignedAgent}>
                          <SelectTrigger id="assignedAgent">
                            <SelectValue placeholder="Select agent" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="agent1">Agent Sarah Johnson</SelectItem>
                            <SelectItem value="agent2">Agent Mike Chen</SelectItem>
                            <SelectItem value="agent3">Agent Lisa Martinez</SelectItem>
                            <SelectItem value="agent4">Agent James Wilson</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="escalationNotes" className="text-sm text-gray-700 mb-2 block">
                          Internal Notes (Optional)
                        </Label>
                        <Textarea
                          id="escalationNotes"
                          placeholder="Add any internal notes for the support team..."
                          value={escalationNotes}
                          onChange={e => setEscalationNotes(e.target.value)}
                          rows={3}
                        />
                      </div>

                      <Button
                        onClick={() => handleEscalate(selectedSubmission.id)}
                        disabled={!assignedAgent || escalationLoading}
                        className="w-full bg-red-600 hover:bg-red-700 text-white"
                      >
                        {escalationLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Creating Ticket...
                          </>
                        ) : (
                          'Escalate to Team'
                        )}
                      </Button>
                    </div>
                  </div>
                )}

                {/* Resolve Button - Only show if pending */}
                {selectedSubmission.status === 'pending' && (
                  <Button
                    onClick={() => handleMarkResolved(selectedSubmission.id)}
                    className="w-full bg-green-600 hover:bg-green-700 text-white"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Mark as Resolved
                  </Button>
                )}

                {/* Escalation Info - Show if already escalated */}
                {selectedSubmission.status === 'escalated' && selectedSubmission.assignedAgent && (
                  <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                    <p className="text-sm text-orange-700">
                      <strong>Assigned to:</strong> {selectedSubmission.assignedAgent}
                    </p>
                    {selectedSubmission.escalationNotes && (
                      <p className="text-sm text-orange-700 mt-2">
                        <strong>Notes:</strong> {selectedSubmission.escalationNotes}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  )
}

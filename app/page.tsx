'use client'

/**
 * Research Validation Assistant
 *
 * A production-ready UI for validating startup ideas with AI-powered research
 * and feasibility analysis. Uses the Validation Coordinator agent to orchestrate
 * research gathering and technical feasibility assessment.
 */

import { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FaGraduationCap, FaArrowLeft, FaLightbulb, FaCheckCircle, FaTimesCircle, FaExclamationTriangle, FaBook, FaGithub, FaBox, FaFileAlt, FaStar, FaExternalLinkAlt, FaSpinner } from 'react-icons/fa'

// TypeScript interfaces from actual test response data
interface ValidationPlanStep {
  step: number
  action: string
}

interface Paper {
  title: string
  source: string
  relevance: string
  link: string
}

interface Repository {
  name: string
  stars: string
  description: string
  link: string
}

interface Product {
  name: string
  description: string
  link: string
}

interface Documentation {
  name: string
  type: string
  link: string
}

interface Resources {
  papers: Paper[]
  repos: Repository[]
  products: Product[]
  docs: Documentation[]
}

interface ValidationResponse {
  feasibilityScore: 'High' | 'Medium' | 'Low'
  feasibilityExplanation: string
  technicalLimitations: string[]
  validationPlan: ValidationPlanStep[]
  resources: Resources
}

const VALIDATION_COORDINATOR_AGENT_ID = '698587c92237a2c55706b01c'

export default function Home() {
  const [idea, setIdea] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [validationResult, setValidationResult] = useState<ValidationResponse | null>(null)
  const [submittedIdea, setSubmittedIdea] = useState('')

  const handleValidate = async () => {
    if (!idea.trim()) {
      setError('Please enter your startup idea')
      return
    }

    setLoading(true)
    setError(null)
    setSubmittedIdea(idea)

    try {
      const result = await callAIAgent(idea, VALIDATION_COORDINATOR_AGENT_ID)

      if (result.success && result.response.status === 'success') {
        setValidationResult(result.response.result as ValidationResponse)
      } else {
        setError(result.error || result.response.message || 'Failed to validate idea. Please try again.')
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setIdea('')
    setValidationResult(null)
    setSubmittedIdea('')
    setError(null)
  }

  const getFeasibilityColor = (score: string) => {
    switch (score) {
      case 'High':
        return 'bg-green-500'
      case 'Medium':
        return 'bg-amber-500'
      case 'Low':
        return 'bg-red-500'
      default:
        return 'bg-gray-500'
    }
  }

  const getFeasibilityIcon = (score: string) => {
    switch (score) {
      case 'High':
        return <FaCheckCircle className="w-8 h-8" />
      case 'Medium':
        return <FaExclamationTriangle className="w-8 h-8" />
      case 'Low':
        return <FaTimesCircle className="w-8 h-8" />
      default:
        return null
    }
  }

  const characterCount = idea.length
  const recommendedLength = 500
  const isNearLimit = characterCount > recommendedLength * 0.8

  // Results view
  if (validationResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-slate-100">
        <div className="max-w-5xl mx-auto px-4 py-8">
          {/* Back button */}
          <Button
            onClick={handleReset}
            variant="ghost"
            className="mb-6 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
          >
            <FaArrowLeft className="mr-2" />
            New Validation
          </Button>

          {/* Idea Summary Card */}
          <Card className="mb-6 border-indigo-200 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-indigo-50 to-indigo-100">
              <CardTitle className="flex items-center gap-2 text-indigo-900">
                <FaLightbulb className="text-indigo-600" />
                Your Startup Idea
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="text-gray-700 leading-relaxed">{submittedIdea}</p>
            </CardContent>
          </Card>

          {/* Feasibility Score Badge */}
          <Card className="mb-6 border-indigo-200 shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4 mb-4">
                <div className={`${getFeasibilityColor(validationResult.feasibilityScore)} text-white p-4 rounded-lg`}>
                  {getFeasibilityIcon(validationResult.feasibilityScore)}
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">
                    {validationResult.feasibilityScore} Feasibility
                  </h3>
                  <Badge className={`${getFeasibilityColor(validationResult.feasibilityScore)} text-white mt-1`}>
                    Technical Assessment
                  </Badge>
                </div>
              </div>
              <p className="text-gray-700 leading-relaxed">
                {validationResult.feasibilityExplanation}
              </p>
            </CardContent>
          </Card>

          {/* Technical Limitations */}
          {validationResult.technicalLimitations && validationResult.technicalLimitations.length > 0 && (
            <Card className="mb-6 border-red-200 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-red-50 to-red-100">
                <CardTitle className="flex items-center gap-2 text-red-900">
                  <FaTimesCircle className="text-red-600" />
                  Technical Limitations
                </CardTitle>
                <CardDescription className="text-red-700">
                  Key challenges and blockers to consider
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <ul className="space-y-3">
                  {validationResult.technicalLimitations.map((limitation, index) => (
                    <li key={index} className="flex gap-3">
                      <span className="text-red-500 mt-1 flex-shrink-0">•</span>
                      <span className="text-gray-700">{limitation}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Validation Plan */}
          {validationResult.validationPlan && validationResult.validationPlan.length > 0 && (
            <Card className="mb-6 border-indigo-200 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-indigo-50 to-indigo-100">
                <CardTitle className="flex items-center gap-2 text-indigo-900">
                  <FaCheckCircle className="text-indigo-600" />
                  Validation Plan
                </CardTitle>
                <CardDescription className="text-indigo-700">
                  Structured steps to validate your startup idea
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <ol className="space-y-4">
                  {validationResult.validationPlan.map((step) => (
                    <li key={step.step} className="flex gap-4">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold">
                          {step.step}
                        </div>
                      </div>
                      <div className="flex-1 pt-1">
                        <p className="text-gray-700 leading-relaxed">{step.action}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          )}

          {/* Resources Section */}
          <Card className="border-indigo-200 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-indigo-50 to-indigo-100">
              <CardTitle className="flex items-center gap-2 text-indigo-900">
                <FaBook className="text-indigo-600" />
                Research Resources
              </CardTitle>
              <CardDescription className="text-indigo-700">
                Curated resources to support your validation journey
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              {/* Academic Papers */}
              {validationResult.resources?.papers && validationResult.resources.papers.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <FaBook className="text-indigo-600" />
                    Academic Papers
                  </h4>
                  <div className="space-y-3">
                    {validationResult.resources.papers.map((paper, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 transition-colors">
                        <div className="flex justify-between items-start gap-4">
                          <div className="flex-1">
                            <h5 className="font-medium text-gray-900 mb-1">{paper.title}</h5>
                            <p className="text-sm text-gray-600 mb-1">{paper.source}</p>
                            <p className="text-sm text-gray-500 italic">{paper.relevance}</p>
                          </div>
                          <a
                            href={paper.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:text-indigo-700 flex-shrink-0"
                          >
                            <FaExternalLinkAlt className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* GitHub Repositories */}
              {validationResult.resources?.repos && validationResult.resources.repos.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <FaGithub className="text-indigo-600" />
                    GitHub Repositories
                  </h4>
                  <div className="space-y-3">
                    {validationResult.resources.repos.map((repo, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 transition-colors">
                        <div className="flex justify-between items-start gap-4">
                          <div className="flex-1">
                            <h5 className="font-medium text-gray-900 mb-1 flex items-center gap-2">
                              {repo.name}
                              <span className="flex items-center gap-1 text-sm text-yellow-600">
                                <FaStar className="w-3 h-3" />
                                {repo.stars}
                              </span>
                            </h5>
                            <p className="text-sm text-gray-600">{repo.description}</p>
                          </div>
                          <a
                            href={repo.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:text-indigo-700 flex-shrink-0"
                          >
                            <FaExternalLinkAlt className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Existing Products */}
              {validationResult.resources?.products && validationResult.resources.products.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <FaBox className="text-indigo-600" />
                    Existing Products
                  </h4>
                  <div className="space-y-3">
                    {validationResult.resources.products.map((product, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 transition-colors">
                        <div className="flex justify-between items-start gap-4">
                          <div className="flex-1">
                            <h5 className="font-medium text-gray-900 mb-1">{product.name}</h5>
                            <p className="text-sm text-gray-600">{product.description}</p>
                          </div>
                          <a
                            href={product.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:text-indigo-700 flex-shrink-0"
                          >
                            <FaExternalLinkAlt className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Technical Documentation */}
              {validationResult.resources?.docs && validationResult.resources.docs.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <FaFileAlt className="text-indigo-600" />
                    Technical Documentation
                  </h4>
                  <div className="space-y-3">
                    {validationResult.resources.docs.map((doc, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 transition-colors">
                        <div className="flex justify-between items-start gap-4">
                          <div className="flex-1">
                            <h5 className="font-medium text-gray-900 mb-1 flex items-center gap-2">
                              {doc.name}
                              <Badge variant="outline" className="text-xs">
                                {doc.type}
                              </Badge>
                            </h5>
                          </div>
                          <a
                            href={doc.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:text-indigo-700 flex-shrink-0"
                          >
                            <FaExternalLinkAlt className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Input view (default state)
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-slate-100 flex items-center justify-center px-4 py-8">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="bg-indigo-600 text-white p-3 rounded-lg">
              <FaGraduationCap className="w-8 h-8" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">
              Research Validation Assistant
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            Get AI-powered technical validation, feasibility analysis, and curated research resources for your startup idea
          </p>
        </div>

        {/* Input Card */}
        <Card className="border-indigo-200 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-indigo-50 to-indigo-100">
            <CardTitle className="text-indigo-900">Describe Your Startup Idea</CardTitle>
            <CardDescription className="text-indigo-700">
              Provide a detailed description of your startup concept, target audience, and key features
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <textarea
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="e.g., AI-powered meal planning app for busy college students that integrates with campus dining services, manages food budgets, and adapts to dietary restrictions in real-time..."
              className="w-full min-h-[160px] p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none text-gray-900 placeholder-gray-400"
              disabled={loading}
            />
            <div className="flex justify-between items-center mt-2">
              <p className={`text-sm ${isNearLimit ? 'text-amber-600' : 'text-gray-500'}`}>
                {characterCount} characters {characterCount < recommendedLength ? `(recommended: ${recommendedLength})` : ''}
              </p>
            </div>

            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            <Button
              onClick={handleValidate}
              disabled={loading || !idea.trim()}
              className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-6 text-lg"
            >
              {loading ? (
                <>
                  <FaSpinner className="mr-2 animate-spin" />
                  Researching technical landscape...
                </>
              ) : (
                <>
                  <FaLightbulb className="mr-2" />
                  Validate Idea
                </>
              )}
            </Button>

            <p className="text-sm text-gray-500 text-center mt-4">
              Our AI agents will research academic papers, GitHub repositories, existing products, and technical documentation to provide comprehensive validation insights
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

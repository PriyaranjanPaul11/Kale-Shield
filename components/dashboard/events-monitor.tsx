'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useContract } from "@/components/contract/contract-provider"
import { Loader2, Activity, AlertCircle, CheckCircle, Clock, RefreshCw } from "lucide-react"

export function EventsMonitor() {
  const { contractService } = useContract()
  const [events, setEvents] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null)

  useEffect(() => {
    fetchEvents()
    // Set up auto-refresh every 30 seconds
    const interval = setInterval(fetchEvents, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchEvents = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      const eventList = await contractService.getEvents()
      setEvents(eventList)
      setLastRefresh(new Date())
    } catch (err) {
      console.error('Error fetching events:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch events')
    } finally {
      setIsLoading(false)
    }
  }

  const getEventIcon = (event: string) => {
    if (event.includes('policy_created') || event.includes('created')) {
      return <CheckCircle className="w-4 h-4 text-green-500" />
    }
    if (event.includes('claim') || event.includes('payout')) {
      return <AlertCircle className="w-4 h-4 text-orange-500" />
    }
    if (event.includes('premium') || event.includes('payment')) {
      return <Clock className="w-4 h-4 text-blue-500" />
    }
    return <Activity className="w-4 h-4 text-primary" />
  }

  const getEventBadge = (event: string) => {
    if (event.includes('policy_created') || event.includes('created')) {
      return <Badge className="bg-green-500 text-white">Policy Created</Badge>
    }
    if (event.includes('claim') || event.includes('payout')) {
      return <Badge className="bg-orange-500 text-white">Claim</Badge>
    }
    if (event.includes('premium') || event.includes('payment')) {
      return <Badge className="bg-blue-500 text-white">Payment</Badge>
    }
    if (event.includes('cancel')) {
      return <Badge className="bg-red-500 text-white">Cancellation</Badge>
    }
    if (event.includes('liquidity') || event.includes('pool')) {
      return <Badge className="bg-purple-500 text-white">Pool</Badge>
    }
    return <Badge variant="secondary">Event</Badge>
  }

  const formatEventText = (event: string) => {
    // Clean up the event string for better readability
    return event
      .replace(/_/g, ' ')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .toLowerCase()
      .replace(/^\w/, c => c.toUpperCase())
  }

  return (
    <Card className="bg-card border-border/40">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-primary flex items-center space-x-2">
            <Activity className="w-5 h-5" />
            <span>Recent Activity</span>
          </CardTitle>
          <CardDescription>
            Latest events from the insurance pool
            {lastRefresh && (
              <span className="block text-xs mt-1">
                Last updated: {lastRefresh.toLocaleTimeString()}
              </span>
            )}
          </CardDescription>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchEvents}
          disabled={isLoading}
          className="border-primary/20 text-primary hover:bg-primary/10"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
        </Button>
      </CardHeader>
      <CardContent>
        {error ? (
          <div className="text-center py-8 text-red-600">
            <AlertCircle className="w-8 h-8 mx-auto mb-2" />
            <p>{error}</p>
            <Button 
              variant="outline" 
              onClick={fetchEvents}
              className="mt-4"
            >
              Retry
            </Button>
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {isLoading ? (
              <div className="flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <span className="ml-2">Loading events...</span>
              </div>
            ) : (
              <>
                <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No recent events found.</p>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {events.slice(0, 10).map((event, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                    {getEventIcon(event)}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{formatEventText(event)}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date().toLocaleTimeString()} {/* In a real app, you'd get timestamp from event */}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {getEventBadge(event)}
                </div>
              </div>
            ))}
            {events.length > 10 && (
              <div className="text-center pt-4">
                <p className="text-sm text-muted-foreground">
                  Showing 10 of {events.length} events
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

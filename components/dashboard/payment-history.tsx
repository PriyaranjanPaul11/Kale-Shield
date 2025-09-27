'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useContract } from "@/components/contract/contract-provider"
import { Loader2, Calendar, DollarSign, Receipt } from "lucide-react"

interface PaymentHistoryProps {
  policyId: string
  isOpen: boolean
  onClose: () => void
}

export function PaymentHistory({ policyId, isOpen, onClose }: PaymentHistoryProps) {
  const { contractService } = useContract()
  const [paymentHistory, setPaymentHistory] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen && policyId) {
      fetchPaymentHistory()
    }
  }, [isOpen, policyId])

  const fetchPaymentHistory = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      const history = await contractService.getPaymentHistory(policyId)
      setPaymentHistory(history)
    } catch (err) {
      console.error('Error fetching payment history:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch payment history')
    } finally {
      setIsLoading(false)
    }
  }

  const formatAmount = (amount: bigint | string): string => {
    const value = typeof amount === 'string' ? BigInt(amount) : amount
    return (Number(value) / 10_000_000).toFixed(2)
  }

  const formatDate = (timestamp: bigint | string): string => {
    const value = typeof timestamp === 'string' ? BigInt(timestamp) : timestamp
    return new Date(Number(value) * 1000).toLocaleDateString()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl max-h-[80vh] overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-primary">Payment History</CardTitle>
            <CardDescription>Policy #{policyId} payment records</CardDescription>
          </div>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </CardHeader>
        <CardContent className="overflow-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <span className="ml-2 text-muted-foreground">Loading payment history...</span>
            </div>
          ) : error ? (
            <div className="text-center py-8 text-red-600">
              <p>{error}</p>
              <Button 
                variant="outline" 
                onClick={fetchPaymentHistory}
                className="mt-4"
              >
                Retry
              </Button>
            </div>
          ) : paymentHistory.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Receipt className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No payment history found for this policy.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-primary">Month</TableHead>
                  <TableHead className="text-primary">Date</TableHead>
                  <TableHead className="text-primary">Amount</TableHead>
                  <TableHead className="text-primary">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paymentHistory.map((payment, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-primary" />
                        <span>Month {payment.month}</span>
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(payment.timestamp)}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <DollarSign className="w-4 h-4 text-primary" />
                        <span>{formatAmount(payment.amount)} KALE</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-green-500 text-white">
                        Paid
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

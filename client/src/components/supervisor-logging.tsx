import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

const productionSchema = z.object({
  houseId: z.string().min(1, "Please select a house"),
  eggsGradeA: z.number().min(0, "Grade A eggs must be 0 or more"),
  eggsGradeB: z.number().min(0, "Grade B eggs must be 0 or more"),
  eggsGradeC: z.number().min(0, "Grade C eggs must be 0 or more"),
  feedGivenKg: z.number().min(0, "Feed given must be 0 or more"),
  mortalityCount: z.number().min(0, "Mortality count must be 0 or more"),
  notes: z.string().optional(),
});

const salesSchema = z.object({
  customerId: z.string().min(1, "Please select a customer"),
  gradeAQty: z.number().min(0, "Grade A quantity must be 0 or more"),
  gradeAPrice: z.number().min(0, "Grade A price must be 0 or more"),
  gradeBQty: z.number().min(0, "Grade B quantity must be 0 or more"),
  gradeBPrice: z.number().min(0, "Grade B price must be 0 or more"),
  gradeCQty: z.number().min(0, "Grade C quantity must be 0 or more"),
  gradeCPrice: z.number().min(0, "Grade C price must be 0 or more"),
  paymentMethod: z.enum(["cash", "transfer", "check"]),
  paymentStatus: z.enum(["paid", "pending"]),
});

export default function SupervisorLogging() {
  const { toast } = useToast();
  const [activeForm, setActiveForm] = useState<'production' | 'sales'>('production');

  const { data: houses } = useQuery({
    queryKey: ["/api/houses"],
  });

  const { data: customers } = useQuery({
    queryKey: ["/api/customers"],
  });

  const productionForm = useForm<z.infer<typeof productionSchema>>({
    resolver: zodResolver(productionSchema),
    defaultValues: {
      houseId: "",
      eggsGradeA: 0,
      eggsGradeB: 0,
      eggsGradeC: 0,
      feedGivenKg: 0,
      mortalityCount: 0,
      notes: "",
    },
  });

  const salesForm = useForm<z.infer<typeof salesSchema>>({
    resolver: zodResolver(salesSchema),
    defaultValues: {
      customerId: "",
      gradeAQty: 0,
      gradeAPrice: 0,
      gradeBQty: 0,
      gradeBPrice: 0,
      gradeCQty: 0,
      gradeCPrice: 0,
      paymentMethod: "cash",
      paymentStatus: "paid",
    },
  });

  const productionMutation = useMutation({
    mutationFn: async (data: z.infer<typeof productionSchema>) => {
      const response = await apiRequest("POST", "/api/daily-logs", {
        ...data,
        houseId: parseInt(data.houseId),
        logDate: new Date().toISOString().split('T')[0],
      });
      return response;
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Production log saved successfully",
      });
      productionForm.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/daily-logs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to save production log",
        variant: "destructive",
      });
    },
  });

  const salesMutation = useMutation({
    mutationFn: async (data: z.infer<typeof salesSchema>) => {
      const response = await apiRequest("POST", "/api/sales", {
        ...data,
        customerId: parseInt(data.customerId),
        saleDate: new Date().toISOString().split('T')[0],
      });
      return response;
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Sale recorded successfully",
      });
      salesForm.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/sales"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to record sale",
        variant: "destructive",
      });
    },
  });

  const onProductionSubmit = (data: z.infer<typeof productionSchema>) => {
    productionMutation.mutate(data);
  };

  const onSalesSubmit = (data: z.infer<typeof salesSchema>) => {
    salesMutation.mutate(data);
  };

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <Button
              onClick={() => setActiveForm('production')}
              className={`p-4 h-auto flex flex-col items-center space-y-2 ${
                activeForm === 'production' 
                  ? 'bg-farm-green text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              data-testid="button-log-production"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
              </svg>
              <span className="text-sm font-medium">Log Production</span>
            </Button>
            <Button
              onClick={() => setActiveForm('sales')}
              className={`p-4 h-auto flex flex-col items-center space-y-2 ${
                activeForm === 'sales' 
                  ? 'bg-farm-amber text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              data-testid="button-record-sale"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
              </svg>
              <span className="text-sm font-medium">Record Sale</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Production Form */}
      {activeForm === 'production' && (
        <Card>
          <CardHeader>
            <CardTitle>Daily Production Log</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...productionForm}>
              <form onSubmit={productionForm.handleSubmit(onProductionSubmit)} className="space-y-4">
                <FormField
                  control={productionForm.control}
                  name="houseId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Select House</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-house">
                            <SelectValue placeholder="Choose house..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {(houses as any)?.map((house: any) => (
                            <SelectItem key={house.id} value={house.id.toString()}>
                              {house.houseName} (Capacity: {house.capacity})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormField
                    control={productionForm.control}
                    name="eggsGradeA"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Grade A Eggs</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="0" 
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-grade-a-eggs"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={productionForm.control}
                    name="eggsGradeB"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Grade B Eggs</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="0" 
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-grade-b-eggs"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={productionForm.control}
                    name="eggsGradeC"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Grade C Eggs</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="0" 
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-grade-c-eggs"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={productionForm.control}
                    name="feedGivenKg"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Feed Given (kg)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.1" 
                            placeholder="0.0" 
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            data-testid="input-feed-given"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={productionForm.control}
                    name="mortalityCount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mortality Count</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="0" 
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-mortality-count"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={productionForm.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Any observations or notes..." 
                          {...field}
                          data-testid="textarea-notes"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full bg-farm-green text-white hover:bg-green-700" 
                  disabled={productionMutation.isPending}
                  data-testid="button-save-production"
                >
                  {productionMutation.isPending ? "Saving..." : "Save Production Log"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {/* Sales Form */}
      {activeForm === 'sales' && (
        <Card>
          <CardHeader>
            <CardTitle>Record Sale</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...salesForm}>
              <form onSubmit={salesForm.handleSubmit(onSalesSubmit)} className="space-y-4">
                <FormField
                  control={salesForm.control}
                  name="customerId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Customer</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-customer">
                            <SelectValue placeholder="Select customer..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {(customers as any)?.map((customer: any) => (
                            <SelectItem key={customer.id} value={customer.id.toString()}>
                              {customer.customerName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    <FormField
                      control={salesForm.control}
                      name="gradeAQty"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Grade A Qty</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="0" 
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                              data-testid="input-grade-a-qty"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={salesForm.control}
                      name="gradeAPrice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Grade A Price ($)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              step="0.01" 
                              placeholder="0.00" 
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                              data-testid="input-grade-a-price"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <FormField
                      control={salesForm.control}
                      name="gradeBQty"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Grade B Qty</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="0" 
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                              data-testid="input-grade-b-qty"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={salesForm.control}
                      name="gradeBPrice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Grade B Price ($)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              step="0.01" 
                              placeholder="0.00" 
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                              data-testid="input-grade-b-price"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={salesForm.control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Payment Method</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-payment-method">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="cash">Cash</SelectItem>
                            <SelectItem value="transfer">Bank Transfer</SelectItem>
                            <SelectItem value="check">Check</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={salesForm.control}
                    name="paymentStatus"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Payment Status</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-payment-status">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="paid">Paid</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-farm-amber text-white hover:bg-yellow-600" 
                  disabled={salesMutation.isPending}
                  data-testid="button-record-sale-submit"
                >
                  {salesMutation.isPending ? "Recording..." : "Record Sale"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

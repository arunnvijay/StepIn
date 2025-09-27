'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Smile, Frown, Meh } from 'lucide-react';

interface FeedbackPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FeedbackPopup({ open, onOpenChange }: FeedbackPopupProps) {
  const { toast } = useToast();
  const [rating, setRating] = useState('');
  const [comment, setComment] = useState('');

  const handleSubmit = () => {
    // This is a dummy submission. In a real app, you'd send this to a server.
    console.log('Feedback submitted:', { rating, comment });
    toast({
      title: 'Feedback Submitted!',
      description: 'Thank you for helping us improve StepIn.',
    });
    onOpenChange(false);
    // Reset state after submission
    setRating('');
    setComment('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Share Your Feedback</DialogTitle>
          <DialogDescription>
            Help us improve your experience. How did we do?
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <RadioGroup 
            onValueChange={setRating} 
            value={rating}
            className="flex justify-around"
          >
            <Label htmlFor="r1" className="flex flex-col items-center gap-2 cursor-pointer">
              <RadioGroupItem value="bad" id="r1" className="sr-only" />
              <Frown className={`h-8 w-8 ${rating === 'bad' ? 'text-destructive' : 'text-muted-foreground'}`} />
              <span className="text-xs">Bad</span>
            </Label>
            <Label htmlFor="r2" className="flex flex-col items-center gap-2 cursor-pointer">
              <RadioGroupItem value="neutral" id="r2" className="sr-only" />
              <Meh className={`h-8 w-8 ${rating === 'neutral' ? 'text-orange-500' : 'text-muted-foreground'}`} />
              <span className="text-xs">Okay</span>
            </Label>
            <Label htmlFor="r3" className="flex flex-col items-center gap-2 cursor-pointer">
              <RadioGroupItem value="good" id="r3" className="sr-only" />
              <Smile className={`h-8 w-8 ${rating === 'good' ? 'text-green-500' : 'text-muted-foreground'}`} />
              <span className="text-xs">Good</span>
            </Label>
          </RadioGroup>
          <Textarea
            placeholder="Tell us more about your experience..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </div>
        <DialogFooter>
          <Button type="submit" onClick={handleSubmit}>Submit Feedback</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

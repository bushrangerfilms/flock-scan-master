import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface TagConfirmDialogProps {
  open: boolean;
  tagNumber: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const TagConfirmDialog = ({
  open,
  tagNumber,
  onConfirm,
  onCancel,
}: TagConfirmDialogProps) => {
  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-2xl">Confirm Tag Number</AlertDialogTitle>
          <AlertDialogDescription className="text-lg pt-4">
            AI detected the following tag number:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="my-6 p-6 bg-secondary rounded-lg border-2 border-primary">
          <p className="text-4xl font-bold text-center text-primary">
            {tagNumber}
          </p>
        </div>
        <AlertDialogDescription className="text-lg">
          Is this correct?
        </AlertDialogDescription>
        <AlertDialogFooter className="gap-3">
          <AlertDialogCancel 
            onClick={onCancel}
            className="h-14 text-lg"
          >
            Retake Photo
          </AlertDialogCancel>
          <AlertDialogAction 
            onClick={onConfirm}
            className="h-14 text-lg bg-primary hover:bg-primary/90"
          >
            Confirm & Save
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

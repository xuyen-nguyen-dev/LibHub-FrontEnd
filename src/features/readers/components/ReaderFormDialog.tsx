import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Sheet } from '@/shared/components/ui/Sheet';
import { Input } from '@/shared/components/ui/Input';
import { Button } from '@/shared/components/ui/Button';
import {
  createReaderFormSchema,
  type CreateReaderFormValues,
} from '@/features/readers/schemas/readerSchema';
import type { ReaderModel } from '@/features/readers/mappers/readerMapper';
import { useCreateReader, useUpdateReader } from '@/features/readers/hooks/useReaders';

export function ReaderFormDialog({
  open,
  onClose,
  editingReader,
}: {
  open: boolean;
  onClose: () => void;
  editingReader: ReaderModel | null;
}) {
  const createReader = useCreateReader();
  const updateReader = useUpdateReader();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateReaderFormValues>({
    resolver: zodResolver(createReaderFormSchema),
  });

  React.useEffect(() => {
    if (editingReader) {
      reset({
        username: '',
        studentCode: editingReader.studentCode,
        fullName: editingReader.fullName,
        className: editingReader.className,
        email: editingReader.email,
        phone: editingReader.phone,
      });
    } else {
      reset({
        username: '',
        studentCode: '',
        fullName: '',
        className: '',
        email: '',
        phone: '',
      });
    }
  }, [editingReader, open, reset]);

  const onSubmit = async (values: CreateReaderFormValues) => {
    if (editingReader) {
      await updateReader.mutateAsync({ id: editingReader.id, data: values });
    } else {
      await createReader.mutateAsync(values);
    }
    onClose();
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={editingReader ? 'Cập nhật Hồ sơ Bạn đọc' : 'Cấp hồ sơ & Thẻ Bạn đọc mới'}
      subtitle="Mỗi bạn đọc được cấp duy nhất một thẻ thư viện gắn mã QR động (FR-03)."
      maxWidthClass="max-w-lg"
      footer={
        <>
          <Button variant="gray" onClick={onClose}>
            Hủy
          </Button>
          <Button
            type="submit"
            form="reader-form"
            loading={createReader.isPending || updateReader.isPending}
          >
            {editingReader ? 'Lưu thay đổi' : 'Tạo hồ sơ & Cấp thẻ'}
          </Button>
        </>
      }
    >
      <form id="reader-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {!editingReader && (
          <Input
            label="Tên đăng nhập (tùy chọn — mặc định dùng Mã SV)"
            placeholder="sv2026015"
            error={errors.username?.message}
            {...register('username')}
          />
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="Mã SV / Giảng viên"
            placeholder="0024410015"
            error={errors.studentCode?.message}
            {...register('studentCode')}
          />
          <Input
            label="Lớp / Đơn vị"
            placeholder="ĐHCNTT23A"
            error={errors.className?.message}
            {...register('className')}
          />
        </div>
        <Input
          label="Họ và tên"
          placeholder="Trần Thị B"
          error={errors.fullName?.message}
          {...register('fullName')}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="Email"
            type="email"
            placeholder="b.tran@dthu.edu.vn"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Số điện thoại"
            placeholder="0912345678"
            error={errors.phone?.message}
            {...register('phone')}
          />
        </div>
      </form>
    </Sheet>
  );
}

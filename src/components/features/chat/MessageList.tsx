import { PagedResult } from "@/types/api.types";
import { MessageDto } from "@/types/customer/user.types";

interface MessageListProps {
  initialMessagesPage: PagedResult<MessageDto>;
  conversationId: number;
}

export function MessageList({
  initialMessagesPage,
  conversationId,
}: MessageListProps) {
  return (
    <div className="flex-1 overflow-hidden">
      <div className="h-full overflow-y-auto p-4 space-y-4">
        {/* Placeholder for messages */}
        <div className="flex justify-start">
          <div className="max-w-xs lg:max-w-md">
            <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-tl-sm p-3">
              <p className="text-sm text-gray-900 dark:text-gray-100">
                Xin chào! Bạn có khỏe không?
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                10:30 AM
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <div className="max-w-xs lg:max-w-md">
            <div className="bg-gradient-to-r from-[#ad46ff] to-[#1447e6] text-white rounded-2xl rounded-tr-sm p-3">
              <p className="text-sm">Mình khỏe, cảm ơn bạn! Bạn thế nào?</p>
              <p className="text-xs text-white/70 mt-1">10:32 AM</p>
            </div>
          </div>
        </div>

        <div className="flex justify-start">
          <div className="max-w-xs lg:max-w-md">
            <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-tl-sm p-3">
              <p className="text-sm text-gray-900 dark:text-gray-100">
                Mình cũng khỏe, hôm nay trời đẹp quá!
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                10:35 AM
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <div className="max-w-xs lg:max-w-md">
            <div className="bg-gradient-to-r from-[#ad46ff] to-[#1447e6] text-white rounded-2xl rounded-tr-sm p-3">
              <p className="text-sm">Đúng rồi! Bạn có muốn đi chơi không?</p>
              <p className="text-xs text-white/70 mt-1">10:36 AM</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

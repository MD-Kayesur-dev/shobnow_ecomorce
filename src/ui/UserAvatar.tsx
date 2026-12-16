import { User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface UserAvatarProps {
  userName: string;
  src?: string | null;
}

const UserAvatar: React.FC<UserAvatarProps> = ({ userName, src }) => {
  return (
    <Avatar className="w-10 h-10">
      {src ? <AvatarImage src={src} alt={userName} /> : null}
      <AvatarFallback aria-label={userName}>
        <User className="w-5 h-5" />
      </AvatarFallback>
    </Avatar>
  );
};

export default UserAvatar;

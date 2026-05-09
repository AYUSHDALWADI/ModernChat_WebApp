export const getSender = (loggedUser, users) => {
    if (!users || users.length < 2 || !loggedUser) return { name: "Unknown User", avatar: "https://ui-avatars.com/api/?name=User" };
    return users[0]?._id === loggedUser._id ? users[1] : users[0];
  };
  
export const getSenderFull = (loggedUser, users) => {
    if (!users || users.length < 2 || !loggedUser) return { name: "Unknown User", avatar: "https://ui-avatars.com/api/?name=User" };
    return users[0]?._id === loggedUser._id ? users[1] : users[0];
};

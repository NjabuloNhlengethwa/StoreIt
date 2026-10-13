# StoreIt

StoreIt is a private built web alterinative to already existing industry standard cloud storage

> For now the purpose StoreIt serves as a basic one person cloud storage option

I built it because I was honestly tired of paying unreasonable amount of money for cloud storage that I sometimes rarely even use.
StoreIt is a privately built, self-hosted web alternative to the industry-standard cloud storage services.

> **Current purpose:** a simple, single-user personal cloud storage.

## Why I Built It

I was tired of paying an unreasonable amount of money for cloud storage that I rarely use.

## Future Plans

I plan to release StoreIt as a free, publicly available template for anyone who also wants to move away from industry cloud storage.

## Tech Stack

| Area                    | Technology                       |
|-------------------------|----------------------------------|
| **Frontend**            | Next.js                          |
| **Frontend Styling**    | Vanilla CSS                      |
| **Frontend Animations** | Framer Motion / GSAP             |
| **Backend**             | Express.js on Node.js            |
| **Database**            | PostgreSQL via Supabase          |
| **Media Storage**       | Cloudflare R2                    |
| **Job Management**      | Redis                            |
| **Auth and Sessions**   | JWT                              |

# **StoreIt Architecture and Design**

 ***Log in***

* Input for username and password  
* Or secrete key (Needs no email or any user data)  
* Sign In with Google option as well  
* Implement either sms gateway or email communication (Maybe both) for verification purposes

***File Storage***  
**Root** 

* A root exists to serve as a parent to all nested files/folders  
* Essentially the cloud itself  
* App loads straight into the root

**Folder**

* A folder exists to serve as a parent to all nest files, whether it be individual files or other folders nested in it  
* No 2 folders can share the same name in their respective root directory  
  * Stores the id instead of name for folder identification  
* Folders should display the file size of all nested files (how big the folder is)  
* Deleting a folder also deletes all nested files and folder  
  * This would mark all folders and files that have a parent\_id that matches this one to be deleted (Moving to the bin)  
* Drag and Dropping works based on current directory location, files are be added to the current open folder

**Files**

* A file belongs to exactly one folder at a time  
* Files can be moved to other folders  
* File size is displayed  
* Deleted files are marked to be deleted (Moved to the Bin)

**Application Functionality**

***Search & Filters***

* Search works based of a file/folder name  
* Filters both by exact file name matches and file names that include search term  
* Files can be filtered by type, date added, size

***Bin***

* Deleted files are marked as to be deleted, thus no longer showing them under a folder but rather the bin  
* Files deleted from the bin are permanently deleted  
* Files can last up to a specific time period in the bin, before being purged

